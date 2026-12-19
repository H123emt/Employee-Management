import Role from '../models/Role.js';
import User from '../models/User.js';
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSIONS_CATALOG,
  ROLES,
} from '../config/constants.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { logAudit } from '../utils/auditLogger.js';

const SYSTEM_ROLE_DESCRIPTIONS = {
  [ROLES.SUPER_ADMIN]: 'Full system access across all modules and settings',
  [ROLES.HR_ADMIN]: 'Manage employees, attendance, leaves, payroll, recruitment, and roles',
  [ROLES.DEPARTMENT_MANAGER]: 'Manage team attendance, leave approvals, and performance reviews',
  [ROLES.EMPLOYEE]: 'Self-service access to own profile, attendance, leaves, and payslips',
};

export const ensureDefaultRoles = async () => {
  const count = await Role.countDocuments();
  if (count > 0) return;

  const defaults = Object.entries(DEFAULT_ROLE_PERMISSIONS).map(([name, permissions]) => ({
    name,
    description: SYSTEM_ROLE_DESCRIPTIONS[name] || '',
    permissions,
    isSystem: true,
    isActive: true,
  }));

  await Role.insertMany(defaults);
};

export const getPermissionsCatalog = async (req, res) => {
  return sendSuccess(res, 200, 'Permissions catalog fetched', PERMISSIONS_CATALOG);
};

export const listRoles = async (req, res, next) => {
  try {
    await ensureDefaultRoles();
    const roles = await Role.find().sort({ isSystem: -1, createdAt: 1 });
    return sendSuccess(res, 200, 'Roles fetched', roles);
  } catch (err) {
    next(err);
  }
};

export const createRole = async (req, res, next) => {
  try {
    await ensureDefaultRoles();
    const { name, description = '', permissions = [] } = req.body;
    const trimmedName = (name || '').trim();
    if (!trimmedName || trimmedName.length < 2) {
      throw new AppError('Role name must be at least 2 characters', 400);
    }
    if (trimmedName.toLowerCase() === ROLES.SUPER_ADMIN.toLowerCase()) {
      throw new AppError('Cannot create a duplicate Super Admin role', 400);
    }

    const exists = await Role.findOne({ name: { $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } });
    if (exists) {
      throw new AppError('A role with this name already exists', 409);
    }

    const validPermissions = [...new Set(permissions.filter((p) => ALL_PERMISSIONS.includes(p)))];
    if (req.user.role !== ROLES.SUPER_ADMIN && validPermissions.includes('settings.manage')) {
      throw new AppError('Only Super Admin can grant system settings permission', 403);
    }

    const role = await Role.create({
      name: trimmedName,
      description: description.trim(),
      permissions: validPermissions,
      isSystem: false,
    });

    await logAudit({
      actor: req.user._id,
      action: 'ROLE_CREATED',
      module: 'Roles',
      targetId: role._id,
      details: { name: role.name, permissions: role.permissions },
      req,
    });

    return sendSuccess(res, 201, 'Role created successfully', role);
  } catch (err) {
    next(err);
  }
};

export const updateRole = async (req, res, next) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) throw new AppError('Role not found', 404);

    if (role.name === ROLES.SUPER_ADMIN) {
      throw new AppError('Super Admin role permissions cannot be modified', 403);
    }
    if (req.user.role !== ROLES.SUPER_ADMIN && role.name === req.user.role) {
      throw new AppError('You cannot modify permissions for your own role', 403);
    }

    const { name, description, permissions, isActive } = req.body;

    if (name && !role.isSystem) {
      const trimmedName = name.trim();
      if (trimmedName.length < 2) throw new AppError('Role name must be at least 2 characters', 400);
      role.name = trimmedName;
    }

    if (description !== undefined) {
      role.description = String(description).trim();
    }

    if (Array.isArray(permissions)) {
      const validPermissions = [...new Set(permissions.filter((p) => ALL_PERMISSIONS.includes(p)))];
      if (req.user.role !== ROLES.SUPER_ADMIN && validPermissions.includes('settings.manage')) {
        throw new AppError('Only Super Admin can grant system settings permission', 403);
      }
      role.permissions = validPermissions;
    }

    if (typeof isActive === 'boolean' && !role.isSystem) {
      role.isActive = isActive;
    }

    await role.save();

    await logAudit({
      actor: req.user._id,
      action: 'ROLE_UPDATED',
      module: 'Roles',
      targetId: role._id,
      details: { name: role.name, permissions: role.permissions },
      req,
    });

    return sendSuccess(res, 200, 'Role updated successfully', role);
  } catch (err) {
    next(err);
  }
};

export const deleteRole = async (req, res, next) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) throw new AppError('Role not found', 404);
    if (role.isSystem) {
      throw new AppError('System roles cannot be deleted', 400);
    }

    const assignedUsers = await User.countDocuments({ role: role.name });
    if (assignedUsers > 0) {
      throw new AppError(`Cannot delete role assigned to ${assignedUsers} user(s)`, 400);
    }

    await role.deleteOne();

    await logAudit({
      actor: req.user._id,
      action: 'ROLE_DELETED',
      module: 'Roles',
      targetId: role._id,
      details: { name: role.name },
      req,
    });

    return sendSuccess(res, 200, 'Role deleted successfully');
  } catch (err) {
    next(err);
  }
};
