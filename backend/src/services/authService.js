import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Role from '../models/Role.js';
import { DEFAULT_ROLE_PERMISSIONS } from '../config/constants.js';
import { AppError } from '../middleware/errorMiddleware.js';

export const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+password')
    .populate({
      path: 'employee',
      select: 'employeeId firstName lastName department designation photoUrl reportingManager employmentStatus',
      populate: [
        { path: 'department', select: 'name code manager' },
        { path: 'designation', select: 'title level' },
      ],
    });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated. Contact Super Admin.', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user);
  const roleDoc = await Role.findOne({ name: user.role, isActive: true }).select('permissions').lean();
  const safeUser = user.toObject();
  delete safeUser.password;
  safeUser.permissions = roleDoc?.permissions || DEFAULT_ROLE_PERMISSIONS[user.role] || [];

  return { user: safeUser, token };
};

export const requestPasswordReset = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Do not leak whether account exists
    return { message: 'If that email exists, a password reset link has been generated.' };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;

  return {
    message: 'If that email exists, a password reset link has been generated.',
    ...(process.env.NODE_ENV !== 'production' ? { resetToken: rawToken, resetUrl } : {}),
  };
};

export const resetUserPassword = async ({ token, password }) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Reset token is invalid or has expired', 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return { message: 'Password has been reset successfully. You can now log in.' };
};

export const changeUserPassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400);
  }

  user.password = newPassword;
  await user.save();

  return { message: 'Password updated successfully' };
};

export const createSystemUser = async (payload) => {
  const existing = await User.findOne({ email: payload.email.toLowerCase() });
  if (existing) {
    throw new AppError('A user with this email already exists', 409);
  }

  let linkedEmployee = null;
  if (payload.employeeId) {
    linkedEmployee = await Employee.findById(payload.employeeId);
    if (!linkedEmployee) {
      throw new AppError('Linked employee not found', 404);
    }
  }

  const user = await User.create({
    name: payload.name,
    email: payload.email.toLowerCase(),
    password: payload.password,
    role: payload.role,
    employee: linkedEmployee ? linkedEmployee._id : null,
  });

  if (linkedEmployee) {
    linkedEmployee.user = user._id;
    await linkedEmployee.save();
  }

  const safeUser = user.toObject();
  delete safeUser.password;
  return safeUser;
};
