import * as authService from '../services/authService.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import { sendSuccess, getPagination, buildPaginationMeta } from '../utils/apiResponse.js';
import { logAudit } from '../utils/auditLogger.js';
import { AppError } from '../middleware/errorMiddleware.js';

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

export const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.loginUser(req.body);
    res.cookie('ems_token', token, getCookieOptions());
    await logAudit({ actor: user._id, action: 'USER_LOGIN', module: 'Auth', targetId: user._id, req });
    return sendSuccess(res, 200, 'Login successful', { user });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await logAudit({ actor: req.user._id, action: 'USER_LOGOUT', module: 'Auth', targetId: req.user._id, req });
    }
    res.clearCookie('ems_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });
    return sendSuccess(res, 200, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'Authenticated user fetched', { user: req.user });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const result = await authService.requestPasswordReset(req.body.email);
    return sendSuccess(res, 200, result.message, result);
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetUserPassword(req.body);
    return sendSuccess(res, 200, result.message);
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const result = await authService.changeUserPassword(req.user._id, req.body);
    await logAudit({ actor: req.user._id, action: 'PASSWORD_CHANGED', module: 'Auth', targetId: req.user._id, req });
    return sendSuccess(res, 200, result.message);
  } catch (err) {
    next(err);
  }
};

export const listUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.isActive !== undefined && req.query.isActive !== '') {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .populate('employee', 'employeeId firstName lastName department')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Users fetched', users, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const user = await authService.createSystemUser(req.body);
    await logAudit({
      actor: req.user._id,
      action: 'USER_CREATED',
      module: 'Users',
      targetId: user._id,
      details: { email: user.email, role: user.role },
      req,
    });
    return sendSuccess(res, 201, 'User created successfully', user);
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (String(user._id) === String(req.user._id) && req.body.isActive === false) {
      throw new AppError('You cannot deactivate your own account', 400);
    }

    Object.assign(user, req.body);
    await user.save();

    if (req.body.password && user.employee) {
      await Employee.findByIdAndUpdate(user.employee, { accountPassword: req.body.password });
    }

    const auditDetails = { ...req.body };
    if (auditDetails.password) auditDetails.password = '[REDACTED]';

    await logAudit({
      actor: req.user._id,
      action: 'USER_UPDATED',
      module: 'Users',
      targetId: user._id,
      details: auditDetails,
      req,
    });

    return sendSuccess(res, 200, 'User updated successfully', user);
  } catch (err) {
    next(err);
  }
};
