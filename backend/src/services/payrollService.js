import PDFDocument from 'pdfkit';
import SalaryStructure from '../models/SalaryStructure.js';
import Payroll from '../models/Payroll.js';
import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import Notification from '../models/Notification.js';
import OrganizationSettings from '../models/OrganizationSettings.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { ATTENDANCE_STATUS, EMPLOYMENT_STATUS, PAYROLL_STATUS, ROLES } from '../config/constants.js';

export const upsertSalaryStructure = async (payload) => {
  const emp = await Employee.findById(payload.employee);
  if (!emp) throw new AppError('Employee not found', 404);

  return SalaryStructure.findOneAndUpdate(
    { employee: payload.employee },
    payload,
    { upsert: true, new: true, runValidators: true }
  ).populate('employee', 'employeeId firstName lastName email');
};

export const listSalaryStructures = async (user) => {
  const filter = {};
  if (user.role === ROLES.EMPLOYEE || user.role === ROLES.DEPARTMENT_MANAGER) {
    filter.employee = user.employee?._id;
  }
  return SalaryStructure.find(filter)
    .populate({
      path: 'employee',
      select: 'employeeId firstName lastName department designation',
      populate: [
        { path: 'department', select: 'name' },
        { path: 'designation', select: 'title' },
      ],
    })
    .sort({ updatedAt: -1 });
};

export const generateMonthlyPayroll = async (actorId, { month, year, bonusesMap = {} }) => {
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  if (!m || !y || m < 1 || m > 12) throw new AppError('Valid month (1-12) and year are required', 400);

  const structures = await SalaryStructure.find().populate('employee');
  const results = [];

  const startDate = new Date(y, m - 1, 1);
  const endDate = new Date(y, m, 0, 23, 59, 59, 999);
  const workingDays = 22;

  for (const s of structures) {
    if (!s.employee || s.employee.employmentStatus === EMPLOYMENT_STATUS.TERMINATED) continue;

    const existing = await Payroll.findOne({ employee: s.employee._id, month: m, year: y });
    if (existing) {
      results.push(existing);
      continue;
    }

    const attendanceRecords = await Attendance.find({
      employee: s.employee._id,
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    const presentDays = attendanceRecords.reduce((acc, r) => {
      if (r.status === ATTENDANCE_STATUS.PRESENT || r.status === ATTENDANCE_STATUS.WFH) return acc + 1;
      if (r.status === ATTENDANCE_STATUS.HALF_DAY) return acc + 0.5;
      return acc;
    }, 0);

    const effectivePresent = attendanceRecords.length === 0 ? workingDays : Math.min(workingDays, presentDays);

    const totalAllowances =
      (s.allowances?.housing || 0) +
      (s.allowances?.transport || 0) +
      (s.allowances?.medical || 0) +
      (s.allowances?.other || 0);

    const bonus = Number(bonusesMap[String(s.employee._id)] || 0);
    const grossSalary = s.basicSalary + totalAllowances + bonus;

    const totalDeductions =
      (s.deductions?.tax || 0) +
      (s.deductions?.providentFund || 0) +
      (s.deductions?.insurance || 0) +
      (s.deductions?.other || 0);

    const netSalary = Math.max(0, Math.round((grossSalary - totalDeductions) * 100) / 100);

    const payroll = await Payroll.create({
      employee: s.employee._id,
      month: m,
      year: y,
      basicSalary: s.basicSalary,
      allowances: s.allowances,
      totalAllowances,
      bonuses: bonus,
      deductions: { ...s.deductions, leaveDeduction: 0 },
      totalDeductions,
      grossSalary,
      netSalary,
      workingDays,
      presentDays: effectivePresent,
      status: PAYROLL_STATUS.PROCESSED,
      generatedBy: actorId,
    });

    if (s.employee.user) {
      await Notification.create({
        recipient: s.employee.user,
        title: `Payroll Generated (${m}/${y})`,
        message: `Your payslip for ${m}/${y} has been generated. Net salary: $${netSalary.toLocaleString()}.`,
        category: 'Payroll',
        link: '/payroll',
        createdBy: actorId,
      });
    }

    results.push(payroll);
  }

  return results;
};

export const listPayrolls = async (user, query, pagination) => {
  const filter = {};
  if (user.role === ROLES.EMPLOYEE || user.role === ROLES.DEPARTMENT_MANAGER) {
    filter.employee = user.employee?._id;
  } else if (query.employee) {
    filter.employee = query.employee;
  }

  if (query.month) filter.month = parseInt(query.month, 10);
  if (query.year) filter.year = parseInt(query.year, 10);
  if (query.status) filter.status = query.status;

  const [payrolls, total] = await Promise.all([
    Payroll.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId firstName lastName email department designation',
        populate: [
          { path: 'department', select: 'name' },
          { path: 'designation', select: 'title' },
        ],
      })
      .sort({ year: -1, month: -1, createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Payroll.countDocuments(filter),
  ]);

  return { payrolls, total };
};

export const markPayrollPaid = async (id, actorId) => {
  const payroll = await Payroll.findById(id).populate('employee');
  if (!payroll) throw new AppError('Payroll record not found', 404);

  payroll.status = PAYROLL_STATUS.PAID;
  payroll.paidAt = new Date();
  await payroll.save();

  if (payroll.employee?.user) {
    await Notification.create({
      recipient: payroll.employee.user,
      title: `Salary Paid (${payroll.month}/${payroll.year})`,
      message: `Your salary of $${payroll.netSalary.toLocaleString()} for ${payroll.month}/${payroll.year} has been marked as Paid.`,
      category: 'Payroll',
      link: '/payroll',
      createdBy: actorId,
    });
  }

  return payroll;
};

export const streamPayslipPdf = async (user, payrollId, res) => {
  const payroll = await Payroll.findById(payrollId).populate({
    path: 'employee',
    populate: [
      { path: 'department', select: 'name' },
      { path: 'designation', select: 'title' },
    ],
  });

  if (!payroll) throw new AppError('Payroll record not found', 404);

  if (
    (user.role === ROLES.EMPLOYEE || user.role === ROLES.DEPARTMENT_MANAGER) &&
    String(payroll.employee?._id) !== String(user.employee?._id)
  ) {
    throw new AppError('Access denied', 403);
  }

  const settings = await OrganizationSettings.findOne();
  const companyName = settings?.companyName || 'Employee Management System';
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const periodLabel = `${monthNames[payroll.month - 1]} ${payroll.year}`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Payslip-${payroll.employee?.employeeId || 'EMP'}-${payroll.month}-${payroll.year}.pdf"`
  );

  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(res);

  doc.fontSize(20).fillColor('#1e293b').text(companyName, { align: 'left' });
  doc.fontSize(10).fillColor('#64748b').text('Official Monthly Salary Payslip', { align: 'left' });
  doc.moveDown();

  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#cbd5e1').stroke();
  doc.moveDown();

  doc.fontSize(11).fillColor('#0f172a');
  doc.text(`Pay Period: ${periodLabel}          Status: ${payroll.status}`);
  doc.text(`Employee: ${payroll.employee?.firstName} ${payroll.employee?.lastName} (${payroll.employee?.employeeId})`);
  doc.text(`Department: ${payroll.employee?.department?.name || 'N/A'}          Designation: ${payroll.employee?.designation?.title || 'N/A'}`);
  doc.text(`Present Days: ${payroll.presentDays} / ${payroll.workingDays}`);
  doc.moveDown();

  doc.fontSize(13).fillColor('#1e293b').text('Earnings', { underline: true });
  doc.fontSize(11).fillColor('#334155');
  doc.text(`Basic Salary: $${payroll.basicSalary.toFixed(2)}`);
  doc.text(`Housing Allowance: $${(payroll.allowances?.housing || 0).toFixed(2)}`);
  doc.text(`Transport Allowance: $${(payroll.allowances?.transport || 0).toFixed(2)}`);
  doc.text(`Medical Allowance: $${(payroll.allowances?.medical || 0).toFixed(2)}`);
  doc.text(`Other Allowances: $${(payroll.allowances?.other || 0).toFixed(2)}`);
  doc.text(`Bonuses: $${(payroll.bonuses || 0).toFixed(2)}`);
  doc.fontSize(11).fillColor('#0f172a').text(`Gross Salary: $${payroll.grossSalary.toFixed(2)}`);
  doc.moveDown();

  doc.fontSize(13).fillColor('#1e293b').text('Deductions', { underline: true });
  doc.fontSize(11).fillColor('#334155');
  doc.text(`Income Tax: $${(payroll.deductions?.tax || 0).toFixed(2)}`);
  doc.text(`Provident Fund: $${(payroll.deductions?.providentFund || 0).toFixed(2)}`);
  doc.text(`Insurance: $${(payroll.deductions?.insurance || 0).toFixed(2)}`);
  doc.text(`Other Deductions: $${(payroll.deductions?.other || 0).toFixed(2)}`);
  doc.fontSize(11).fillColor('#0f172a').text(`Total Deductions: $${payroll.totalDeductions.toFixed(2)}`);
  doc.moveDown();

  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#cbd5e1').stroke();
  doc.moveDown(0.5);
  doc.fontSize(14).fillColor('#0f766e').text(`Net Salary Payable: $${payroll.netSalary.toFixed(2)}`, { align: 'right' });
  doc.moveDown(2);
  doc.fontSize(9).fillColor('#94a3b8').text('This is a system-generated payslip from Employee Management System.', { align: 'center' });

  doc.end();
};
