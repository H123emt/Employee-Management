import { sendError } from '../utils/apiResponse.js';
import { ROLES } from '../config/constants.js';

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required.');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        'Access denied. You do not have permission to perform this action.'
      );
    }
    next();
  };
};

export const requirePermission = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required.');
    }
    if (req.user.role === ROLES.SUPER_ADMIN) {
      return next();
    }
    const userPerms = req.user.permissions || [];
    const hasAny = requiredPermissions.some((p) => userPerms.includes(p));
    if (!hasAny) {
      return sendError(
        res,
        403,
        'Access denied. Missing required permission.'
      );
    }
    next();
  };
};
