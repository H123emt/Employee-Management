import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import OrganizationSettings from '../models/OrganizationSettings.js';
import Notification from '../models/Notification.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { ATTENDANCE_STATUS, ROLES } from '../config/constants.js';

const getDayStart = (d = new Date()) => {
  const dt = new Date(d);
  dt.setHours(0, 0, 0, 0);
  return dt;
};

const parseTimeOnDate = (date, timeStr) => {
  const [h, m] = (timeStr || '09:00').split(':').map(Number);
  const dt = new Date(date);
  dt.setHours(h || 9, m || 0, 0, 0);
  return dt;
};

export const checkIn = async (user, { status = ATTENDANCE_STATUS.PRESENT, notes = '' }) => {
  if (!user.employee) throw new AppError('No employee profile linked to your account', 400);

  const today = getDayStart();
  const existing = await Attendance.findOne({ employee: user.employee._id, date: today });
  if (existing && existing.checkIn) {
    throw new AppError('You have already checked in today', 400);
  }

  const now = new Date();
  const settings = await OrganizationSettings.findOne();
  const workStart = parseTimeOnDate(today, settings?.workStartTime || '09:00');
  const thresholdMs = (settings?.lateThresholdMinutes ?? 15) * 60 * 1000;
  const isLate = now.getTime() > workStart.getTime() + thresholdMs;

  const record = existing
    ? Object.assign(existing, {
        checkIn: now,
        status: status === ATTENDANCE_STATUS.WFH ? ATTENDANCE_STATUS.WFH : ATTENDANCE_STATUS.PRESENT,
        isLate,
        notes,
      })
    : new Attendance({
        employee: user.employee._id,
        date: today,
        checkIn: now,
        status: status === ATTENDANCE_STATUS.WFH ? ATTENDANCE_STATUS.WFH : ATTENDANCE_STATUS.PRESENT,
        isLate,
        notes,
      });

  await record.save();

  if (isLate) {
    await Notification.create({
      recipient: user._id,
      title: 'Late Check-In Recorded',
      message: `You checked in late today at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
      category: 'Attendance',
      link: '/attendance',
    });
  }

  return record;
};

export const checkOut = async (user) => {
  if (!user.employee) throw new AppError('No employee profile linked to your account', 400);

  const today = getDayStart();
  const record = await Attendance.findOne({ employee: user.employee._id, date: today });
  if (!record || !record.checkIn) {
    throw new AppError('You must check in before checking out', 400);
  }
  if (record.checkOut) {
    throw new AppError('You have already checked out today', 400);
  }

  const now = new Date();
  const hours = Math.round(((now.getTime() - record.checkIn.getTime()) / (1000 * 60 * 60)) * 100) / 100;

  const settings = await OrganizationSettings.findOne();
  const workEnd = parseTimeOnDate(today, settings?.workEndTime || '18:00');
  const isEarlyDeparture = now.getTime() < workEnd.getTime();

  record.checkOut = now;
  record.workingHours = hours;
  record.isEarlyDeparture = isEarlyDeparture;
  if (hours < 4 && record.status !== ATTENDANCE_STATUS.WFH) {
    record.status = ATTENDANCE_STATUS.HALF_DAY;
  }

  await record.save();
  return record;
};

export const getTodayStatus = async (user) => {
  if (!user.employee) return null;
  const today = getDayStart();
  return Attendance.findOne({ employee: user.employee._id, date: today });
};

export const listAttendance = async (user, query, pagination) => {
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

  if (query.employee && (user.role === ROLES.SUPER_ADMIN || user.role === ROLES.HR_ADMIN)) {
    filter.employee = query.employee;
  }
  if (query.status) filter.status = query.status;

  if (query.month && query.year) {
    const m = parseInt(query.month, 10) - 1;
    const y = parseInt(query.year, 10);
    filter.date = {
      $gte: new Date(y, m, 1),
      $lte: new Date(y, m + 1, 0, 23, 59, 59, 999),
    };
  }

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate({
        path: 'employee',
        select: 'employeeId firstName lastName department photoUrl',
        populate: { path: 'department', select: 'name' },
      })
      .sort({ date: -1, checkIn: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Attendance.countDocuments(filter),
  ]);

  return { records, total };
};

export const markAttendanceManual = async (payload) => {
  const date = getDayStart(new Date(payload.date));
  const checkIn = payload.checkIn ? new Date(payload.checkIn) : null;
  const checkOut = payload.checkOut ? new Date(payload.checkOut) : null;

  let workingHours = 0;
  if (checkIn && checkOut) {
    workingHours = Math.round(((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60)) * 100) / 100;
  }

  const record = await Attendance.findOneAndUpdate(
    { employee: payload.employee, date },
    {
      employee: payload.employee,
      date,
      checkIn,
      checkOut,
      workingHours,
      status: payload.status,
      isLate: Boolean(payload.isLate),
      isEarlyDeparture: Boolean(payload.isEarlyDeparture),
      notes: payload.notes || '',
    },
    { upsert: true, new: true, runValidators: true }
  ).populate('employee', 'employeeId firstName lastName');

  return record;
};

export const getMonthlySummary = async (month, year) => {
  const m = parseInt(month, 10) - 1;
  const y = parseInt(year, 10);
  const start = new Date(y, m, 1);
  const end = new Date(y, m + 1, 0, 23, 59, 59, 999);

  return Attendance.aggregate([
    { $match: { date: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: '$employee',
        presentDays: {
          $sum: {
            $cond: [{ $in: ['$status', [ATTENDANCE_STATUS.PRESENT, ATTENDANCE_STATUS.WFH]] }, 1, 0],
          },
        },
        halfDays: {
          $sum: { $cond: [{ $eq: ['$status', ATTENDANCE_STATUS.HALF_DAY] }, 1, 0] },
        },
        absentDays: {
          $sum: { $cond: [{ $eq: ['$status', ATTENDANCE_STATUS.ABSENT] }, 1, 0] },
        },
        lateCount: { $sum: { $cond: ['$isLate', 1, 0] } },
        totalHours: { $sum: '$workingHours' },
      },
    },
    {
      $lookup: {
        from: 'employees',
        localField: '_id',
        foreignField: '_id',
        as: 'employee',
      },
    },
    { $unwind: '$employee' },
    {
      $project: {
        employeeId: '$employee.employeeId',
        name: { $concat: ['$employee.firstName', ' ', '$employee.lastName'] },
        presentDays: 1,
        halfDays: 1,
        absentDays: 1,
        lateCount: 1,
        totalHours: { $round: ['$totalHours', 2] },
      },
    },
  ]);
};
