import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import Attendance from '../models/Attendance.js';
import LeaveRequest from '../models/LeaveRequest.js';
import Payroll from '../models/Payroll.js';
import JobPosting from '../models/JobPosting.js';
import Holiday from '../models/Holiday.js';
import Notification from '../models/Notification.js';
import OrganizationSettings from '../models/OrganizationSettings.js';
import AuditLog from '../models/AuditLog.js';
import { sendSuccess, getPagination, buildPaginationMeta } from '../utils/apiResponse.js';
import { logAudit } from '../utils/auditLogger.js';
import { ATTENDANCE_STATUS, EMPLOYMENT_STATUS, LEAVE_STATUS, ROLES } from '../config/constants.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
      totalDepartments,
      pendingLeaves,
      openJobs,
      presentToday,
      upcomingHolidays,
      announcements,
      deptStats,
    ] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ employmentStatus: { $in: [EMPLOYMENT_STATUS.ACTIVE, EMPLOYMENT_STATUS.PROBATION] } }),
      Employee.countDocuments({ employmentStatus: { $in: [EMPLOYMENT_STATUS.RESIGNED, EMPLOYMENT_STATUS.TERMINATED] } }),
      Department.countDocuments({ isActive: true }),
      LeaveRequest.countDocuments({ status: { $in: [LEAVE_STATUS.PENDING, LEAVE_STATUS.MANAGER_APPROVED] } }),
      JobPosting.countDocuments({ status: 'Open' }),
      Attendance.countDocuments({
        date: { $gte: todayStart, $lte: todayEnd },
        status: { $in: [ATTENDANCE_STATUS.PRESENT, ATTENDANCE_STATUS.WFH, ATTENDANCE_STATUS.HALF_DAY] },
      }),
      Holiday.find({ date: { $gte: todayStart } }).sort({ date: 1 }).limit(5).lean(),
      Notification.find({ isAnnouncement: true }).sort({ createdAt: -1 }).limit(5).lean(),
      Employee.aggregate([
        { $match: { department: { $ne: null } } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'departments',
            localField: '_id',
            foreignField: '_id',
            as: 'dept',
          },
        },
        { $unwind: '$dept' },
        { $project: { name: '$dept.name', code: '$dept.code', count: 1 } },
      ]),
    ]);

    // Monthly payroll summary
    const payrollAgg = await Payroll.aggregate([
      { $match: { month: currentMonth, year: currentYear } },
      {
        $group: {
          _id: null,
          totalNet: { $sum: '$netSalary' },
          totalGross: { $sum: '$grossSalary' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Role-specific personal stats
    let personal = null;
    if (req.user.employee) {
      const empId = req.user.employee._id;
      const [todayAttendance, myPendingLeaves] = await Promise.all([
        Attendance.findOne({ employee: empId, date: todayStart }).lean(),
        LeaveRequest.countDocuments({ employee: empId, status: LEAVE_STATUS.PENDING }),
      ]);
      personal = { todayAttendance, myPendingLeaves };
    }

    // Team stats for manager
    let team = null;
    if (req.user.role === ROLES.DEPARTMENT_MANAGER && req.user.employee) {
      const managedDepts = await Department.find({ manager: req.user.employee._id }).select('_id').lean();
      const teamIds = await Employee.find({
        $or: [
          { department: { $in: managedDepts.map((d) => d._id) } },
          { reportingManager: req.user.employee._id },
        ],
      })
        .select('_id')
        .lean();
      const ids = teamIds.map((e) => e._id);
      const [teamCount, teamPendingLeaves, teamPresentToday] = await Promise.all([
        Promise.resolve(ids.length),
        LeaveRequest.countDocuments({ employee: { $in: ids }, status: LEAVE_STATUS.PENDING }),
        Attendance.countDocuments({
          employee: { $in: ids },
          date: { $gte: todayStart, $lte: todayEnd },
          status: { $in: [ATTENDANCE_STATUS.PRESENT, ATTENDANCE_STATUS.WFH] },
        }),
      ]);
      team = { teamCount, teamPendingLeaves, teamPresentToday };
    }

    return sendSuccess(res, 200, 'Dashboard statistics fetched', {
      overview: {
        totalEmployees,
        activeEmployees,
        inactiveEmployees,
        totalDepartments,
        pendingLeaves,
        openJobs,
        presentToday,
        monthlyPayroll: payrollAgg[0] || { totalNet: 0, totalGross: 0, count: 0 },
      },
      deptStats,
      upcomingHolidays,
      announcements,
      personal,
      team,
    });
  } catch (err) {
    next(err);
  }
};

export const getReportsAnalytics = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();

    const [
      statusBreakdown,
      departmentBreakdown,
      leaveBreakdown,
      payrollMonthly,
      attendanceStats,
      joiningMonthly,
    ] = await Promise.all([
      Employee.aggregate([{ $group: { _id: '$employmentStatus', count: { $sum: 1 } } }]),
      Employee.aggregate([
        { $match: { department: { $ne: null } } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
        { $unwind: '$dept' },
        { $project: { name: '$dept.name', count: 1 } },
      ]),
      LeaveRequest.aggregate([
        { $group: { _id: { type: '$leaveType', status: '$status' }, count: { $sum: 1 }, days: { $sum: '$totalDays' } } },
      ]),
      Payroll.aggregate([
        { $match: { year } },
        {
          $group: {
            _id: '$month',
            totalGross: { $sum: '$grossSalary' },
            totalNet: { $sum: '$netSalary' },
            employees: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Attendance.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 }, avgHours: { $avg: '$workingHours' } } },
      ]),
      Employee.aggregate([
        { $match: { joiningDate: { $gte: new Date(year, 0, 1), $lte: new Date(year, 11, 31) } } },
        { $group: { _id: { $month: '$joiningDate' }, joined: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return sendSuccess(res, 200, 'Reports & analytics fetched', {
      year,
      statusBreakdown,
      departmentBreakdown,
      leaveBreakdown,
      payrollMonthly,
      attendanceStats,
      joiningMonthly,
    });
  } catch (err) {
    next(err);
  }
};

export const getSettings = async (req, res, next) => {
  try {
    let settings = await OrganizationSettings.findOne();
    if (!settings) {
      settings = await OrganizationSettings.create({});
    }
    return sendSuccess(res, 200, 'Organization settings fetched', settings);
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    let settings = await OrganizationSettings.findOne();
    if (!settings) {
      settings = await OrganizationSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    await logAudit({
      actor: req.user._id,
      action: 'SETTINGS_UPDATED',
      module: 'Settings',
      targetId: settings._id,
      details: req.body,
      req,
    });
    return sendSuccess(res, 200, 'Organization settings updated', settings);
  } catch (err) {
    next(err);
  }
};

export const getAuditLogs = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const filter = {};
    if (req.query.module) filter.module = req.query.module;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('actor', 'name email role')
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
      AuditLog.countDocuments(filter),
    ]);

    return sendSuccess(
      res,
      200,
      'Audit logs fetched',
      logs,
      buildPaginationMeta(total, pagination.page, pagination.limit)
    );
  } catch (err) {
    next(err);
  }
};
