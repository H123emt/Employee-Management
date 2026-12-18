import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendError } from '../utils/apiResponse.js';

export const authenticate = async (req, res, next) => {
  try {
    const token =
      req.cookies?.peoplehub_token ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : null);

    if (!token) {
      return sendError(res, 401, 'Authentication required. Please log in.');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate({
      path: 'employee',
      select: 'employeeId firstName lastName department designation photoUrl reportingManager employmentStatus',
      populate: [
        { path: 'department', select: 'name code manager' },
        { path: 'designation', select: 'title level' },
      ],
    });

    if (!user || !user.isActive) {
      return sendError(res, 401, 'Account is inactive or no longer exists.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 401, 'Session expired. Please log in again.');
    }
    return sendError(res, 401, 'Invalid authentication token.');
  }
};
