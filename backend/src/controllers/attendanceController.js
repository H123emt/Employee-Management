import * as attendanceService from '../services/attendanceService.js';
import { sendSuccess, getPagination, buildPaginationMeta } from '../utils/apiResponse.js';

export const checkIn = async (req, res, next) => {
  try {
    const record = await attendanceService.checkIn(req.user, req.body);
    return sendSuccess(res, 200, 'Checked in successfully', record);
  } catch (err) {
    next(err);
  }
};

export const checkOut = async (req, res, next) => {
  try {
    const record = await attendanceService.checkOut(req.user);
    return sendSuccess(res, 200, 'Checked out successfully', record);
  } catch (err) {
    next(err);
  }
};

export const getToday = async (req, res, next) => {
  try {
    const record = await attendanceService.getTodayStatus(req.user);
    return sendSuccess(res, 200, 'Today attendance status fetched', record);
  } catch (err) {
    next(err);
  }
};

export const getAttendance = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { records, total } = await attendanceService.listAttendance(req.user, req.query, pagination);
    return sendSuccess(
      res,
      200,
      'Attendance records fetched',
      records,
      buildPaginationMeta(total, pagination.page, pagination.limit)
    );
  } catch (err) {
    next(err);
  }
};

export const markManual = async (req, res, next) => {
  try {
    const record = await attendanceService.markAttendanceManual(req.body);
    return sendSuccess(res, 200, 'Attendance updated', record);
  } catch (err) {
    next(err);
  }
};

export const getMonthlyReport = async (req, res, next) => {
  try {
    const now = new Date();
    const month = req.query.month || now.getMonth() + 1;
    const year = req.query.year || now.getFullYear();
    const report = await attendanceService.getMonthlySummary(month, year);
    return sendSuccess(res, 200, 'Monthly attendance report generated', report);
  } catch (err) {
    next(err);
  }
};
