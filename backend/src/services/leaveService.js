import LeaveRequest from '../models/LeaveRequest.js';
import LeaveBalance from '../models/LeaveBalance.js';
import Holiday from '../models/Holiday.js';
import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import Notification from '../models/Notification.js';
import OrganizationSettings from '../models/OrganizationSettings.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { LEAVE_STATUS, ROLES } from '../config/constants.js';

const getOrCreateBalance = async (employeeId, year = new Date().getFullYear()) => {
  let balance = await LeaveBalance.findOne({ employee: employeeId, year });
  if (!balance) {
    const settings = await OrganizationSettings.findOne();
    const quotas = settings?.defaultLeaveQuotas || { Casual: 12, Sick: 10, Earned: 15 };
    balance = await LeaveBalance.create({
      employee: employeeId,
      year,
      casual: { total: quotas.Casual, used: 0 },
      sick: { total: quotas.Sick, used: 0 },
      earned: { total: quotas.Earned, used: 0 },
    });
  }
  return balance;
};

const calculateDays = (start, end) => {
  const s = new Date(start);
  const e = new Date(end);
  s.setHours(0, 0, 0, 0);
  e.setHours(0, 0, 0, 0);
  if (e < s) throw new AppError('End date cannot be earlier than start date', 400);
  return Math.floor((e - s) / (1000 * 60 * 60 * 24)) + 1;
};

export const applyLeave = async (user, payload) => {
  const employeeId =
    (user.role === ROLES.SUPER_ADMIN || user.role === ROLES.HR_ADMIN) && payload.employee
      ? payload.employee
      : user.employee?._id;

  if (!employeeId) throw new AppError('Employee profile is required to apply for leave', 400);

  const totalDays = payload.totalDays || calculateDays(payload.startDate, payload.endDate);
  const year = new Date(payload.startDate).getFullYear();
  const balance = await getOrCreateBalance(employeeId, year);

  const key = payload.leaveType.toLowerCase();
  const remaining = (balance[key]?.total || 0) - (balance[key]?.used || 0);
  if (totalDays > remaining) {
    throw new AppError(`Insufficient ${payload.leaveType} leave balance. Remaining: ${remaining} days.`, 400);
  }

  const leave = await LeaveRequest.create({
    employee: employeeId,
    leaveType: payload.leaveType,
    startDate: payload.startDate,
    endDate: payload.endDate,
    totalDays,
    reason: payload.reason,
  });

  return leave.populate('employee', 'employeeId firstName lastName');
};

export const listLeaveRequests = async (user, query, pagination) => {
  const filter = {};

  if (user.role === ROLES.EMPLOYEE) {
    filter.employee = user.employee?._id;
  } else if (user.role === ROLES.DEPARTMENT_MANAGER) {
    const managedDepts = await Department.find({ manager: user.employee?._id }).select('_id').lean();
    const teamEmployees = await Employee.find({
      $or: [
        { department: { $in: managedDepts.map((d) => d._id) } },
        { reportingManager: user.employee?._id },
        { _id: user.employee?._id },
      ],
    })
      .select('_id')
      .lean();
    filter.employee = { $in: teamEmployees.map((e) => e._id) };
  }

  if (query.status) filter.status = query.status;
  if (query.leaveType) filter.leaveType = query.leaveType;

  const [requests, total] = await Promise.all([
    LeaveRequest.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId firstName lastName department photoUrl',
        populate: { path: 'department', select: 'name' },
      })
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    LeaveRequest.countDocuments(filter),
  ]);

  return { requests, total };
};

export const reviewLeaveRequest = async (user, leaveId, { decision, comments = '' }) => {
  const leave = await LeaveRequest.findById(leaveId).populate('employee');
  if (!leave) throw new AppError('Leave request not found', 404);

  if (!['Approved', 'Rejected'].includes(decision)) {
    throw new AppError('Decision must be Approved or Rejected', 400);
  }

  if (leave.status === LEAVE_STATUS.APPROVED || leave.status === LEAVE_STATUS.REJECTED || leave.status === LEAVE_STATUS.CANCELLED) {
    throw new AppError(`Leave request is already ${leave.status}`, 400);
  }

  if (user.role === ROLES.DEPARTMENT_MANAGER) {
    if (String(leave.employee._id) === String(user.employee?._id)) {
      throw new AppError('You cannot approve your own leave request', 403);
    }
    leave.managerApproval = {
      status: decision,
      reviewedBy: user._id,
      reviewedAt: new Date(),
      comments,
    };
    leave.status = decision === 'Rejected' ? LEAVE_STATUS.REJECTED : LEAVE_STATUS.MANAGER_APPROVED;
  } else if (user.role === ROLES.HR_ADMIN || user.role === ROLES.SUPER_ADMIN) {
    leave.hrApproval = {
      status: decision,
      reviewedBy: user._id,
      reviewedAt: new Date(),
      comments,
    };
    leave.status = decision === 'Approved' ? LEAVE_STATUS.APPROVED : LEAVE_STATUS.REJECTED;

    if (decision === 'Approved') {
      const year = new Date(leave.startDate).getFullYear();
      const balance = await getOrCreateBalance(leave.employee._id, year);
      const key = leave.leaveType.toLowerCase();
      balance[key].used += leave.totalDays;
      await balance.save();
    }
  } else {
    throw new AppError('Not authorized to review leave requests', 403);
  }

  await leave.save();

  if (leave.employee?.user) {
    await Notification.create({
      recipient: leave.employee.user,
      title: `Leave Request ${leave.status}`,
      message: `Your ${leave.leaveType} leave request (${leave.totalDays} day(s)) has been marked as ${leave.status}.`,
      category: 'Leave',
      link: '/leaves',
      createdBy: user._id,
    });
  }

  return leave;
};

export const cancelLeaveRequest = async (user, leaveId) => {
  const leave = await LeaveRequest.findById(leaveId);
  if (!leave) throw new AppError('Leave request not found', 404);
  if (String(leave.employee) !== String(user.employee?._id)) {
    throw new AppError('You can only cancel your own leave requests', 403);
  }
  if (leave.status !== LEAVE_STATUS.PENDING) {
    throw new AppError('Only pending leave requests can be cancelled', 400);
  }
  leave.status = LEAVE_STATUS.CANCELLED;
  await leave.save();
  return leave;
};

export const getLeaveBalance = async (user, employeeId) => {
  const targetId = employeeId || user.employee?._id;
  if (!targetId) throw new AppError('Employee ID is required', 400);
  if (user.role === ROLES.EMPLOYEE && String(targetId) !== String(user.employee?._id)) {
    throw new AppError('Access denied', 403);
  }
  return getOrCreateBalance(targetId, new Date().getFullYear());
};

export const listHolidays = async (year) => {
  const filter = {};
  if (year) {
    const y = parseInt(year, 10);
    filter.date = { $gte: new Date(y, 0, 1), $lte: new Date(y, 11, 31, 23, 59, 59) };
  }
  return Holiday.find(filter).sort({ date: 1 });
};

export const createHoliday = async (payload) => Holiday.create(payload);

export const deleteHoliday = async (id) => {
  const h = await Holiday.findByIdAndDelete(id);
  if (!h) throw new AppError('Holiday not found', 404);
  return h;
};
