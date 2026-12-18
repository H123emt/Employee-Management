import * as leaveService from '../services/leaveService.js';
import { sendSuccess, getPagination, buildPaginationMeta } from '../utils/apiResponse.js';
import { logAudit } from '../utils/auditLogger.js';

export const applyLeave = async (req, res, next) => {
  try {
    const leave = await leaveService.applyLeave(req.user, req.body);
    return sendSuccess(res, 201, 'Leave application submitted', leave);
  } catch (err) {
    next(err);
  }
};

export const getLeaveRequests = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { requests, total } = await leaveService.listLeaveRequests(req.user, req.query, pagination);
    return sendSuccess(
      res,
      200,
      'Leave requests fetched',
      requests,
      buildPaginationMeta(total, pagination.page, pagination.limit)
    );
  } catch (err) {
    next(err);
  }
};

export const reviewLeave = async (req, res, next) => {
  try {
    const leave = await leaveService.reviewLeaveRequest(req.user, req.params.id, req.body);
    await logAudit({
      actor: req.user._id,
      action: `LEAVE_${req.body.decision?.toUpperCase()}`,
      module: 'Leaves',
      targetId: leave._id,
      req,
    });
    return sendSuccess(res, 200, `Leave request ${leave.status}`, leave);
  } catch (err) {
    next(err);
  }
};

export const cancelLeave = async (req, res, next) => {
  try {
    const leave = await leaveService.cancelLeaveRequest(req.user, req.params.id);
    return sendSuccess(res, 200, 'Leave request cancelled', leave);
  } catch (err) {
    next(err);
  }
};

export const getBalance = async (req, res, next) => {
  try {
    const balance = await leaveService.getLeaveBalance(req.user, req.query.employeeId);
    return sendSuccess(res, 200, 'Leave balance fetched', balance);
  } catch (err) {
    next(err);
  }
};

export const getHolidays = async (req, res, next) => {
  try {
    const holidays = await leaveService.listHolidays(req.query.year);
    return sendSuccess(res, 200, 'Holidays fetched', holidays);
  } catch (err) {
    next(err);
  }
};

export const createHoliday = async (req, res, next) => {
  try {
    const holiday = await leaveService.createHoliday(req.body);
    return sendSuccess(res, 201, 'Holiday added', holiday);
  } catch (err) {
    next(err);
  }
};

export const deleteHoliday = async (req, res, next) => {
  try {
    await leaveService.deleteHoliday(req.params.id);
    return sendSuccess(res, 200, 'Holiday deleted');
  } catch (err) {
    next(err);
  }
};
