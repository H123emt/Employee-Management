import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import LeaveBalance from '../models/LeaveBalance.js';
import OrganizationSettings from '../models/OrganizationSettings.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { ROLES } from '../config/constants.js';

export const generateEmployeeId = async () => {
  const last = await Employee.findOne({ employeeId: /^ID-\d+$/ })
    .sort({ employeeId: -1 })
    .select('employeeId')
    .lean();

  if (!last) return 'ID-0001';
  const num = parseInt(last.employeeId.split('-')[1], 10) || 0;
  return `ID-${String(num + 1).padStart(4, '0')}`;
};

export const listEmployees = async (user, query, pagination) => {
  const filter = {};

  if (user.role === ROLES.DEPARTMENT_MANAGER) {
    const managedDepts = await Department.find({ manager: user.employee?._id }).select('_id').lean();
    const deptIds = managedDepts.map((d) => d._id);
    filter.$or = [
      { department: { $in: deptIds } },
      { reportingManager: user.employee?._id },
      { _id: user.employee?._id },
    ];
  } else if (user.role === ROLES.EMPLOYEE) {
    filter._id = user.employee?._id;
  }

  if (query.department) filter.department = query.department;
  if (query.status) filter.employmentStatus = query.status;
  if (query.employmentType) filter.employmentType = query.employmentType;
  if (query.search) {
    const regex = { $regex: query.search, $options: 'i' };
    const searchCond = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { employeeId: regex },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
      delete filter.$or;
    } else {
      filter.$or = searchCond;
    }
  }

  const sortField = query.sortBy || 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

  const isManager = user.role === ROLES.DEPARTMENT_MANAGER;
  const isAdminOrHR = user.role === ROLES.SUPER_ADMIN || user.role === ROLES.HR_ADMIN;
  const selectFields = isManager
    ? '-bankDetails -systemNumber -systemPassword -accountPassword'
    : !isAdminOrHR
    ? '-accountPassword'
    : '';

  const [employees, total] = await Promise.all([
    Employee.find(filter)
      .select(selectFields)
      .populate('department', 'name code')
      .populate('designation', 'title level')
      .populate('reportingManager', 'employeeId firstName lastName')
      .populate('user', 'role isActive lastLogin')
      .sort({ [sortField]: sortOrder })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Employee.countDocuments(filter),
  ]);

  return { employees, total };
};

export const getEmployeeById = async (user, id) => {
  const emp = await Employee.findById(id)
    .populate('department', 'name code manager')
    .populate('designation', 'title level')
    .populate('reportingManager', 'employeeId firstName lastName email')
    .populate('user', 'role isActive lastLogin');

  if (!emp) throw new AppError('Employee not found', 404);

  if (user.role === ROLES.EMPLOYEE) {
    if (String(emp._id) !== String(user.employee?._id)) {
      throw new AppError('Access denied', 403);
    }
    const sanitized = emp.toObject();
    delete sanitized.accountPassword;
    return sanitized;
  }

  if (user.role === ROLES.DEPARTMENT_MANAGER) {
    const isSelf = String(emp._id) === String(user.employee?._id);
    const isDirectReport = String(emp.reportingManager?._id) === String(user.employee?._id);
    const isDeptManager = emp.department && String(emp.department.manager) === String(user.employee?._id);
    if (!isSelf && !isDirectReport && !isDeptManager) {
      throw new AppError('Access denied. Employee is outside your department.', 403);
    }
    const sanitized = emp.toObject();
    delete sanitized.accountPassword;
    if (!isSelf) {
      delete sanitized.bankDetails;
      delete sanitized.systemNumber;
      delete sanitized.systemPassword;
    }
    return sanitized;
  }

  return emp;
};

export const createEmployee = async (payload) => {
  const employeeId = payload.employeeId || (await generateEmployeeId());

  const existing = await Employee.findOne({
    $or: [{ email: payload.email.toLowerCase() }, { employeeId }],
  });
  if (existing) {
    throw new AppError('Employee with this email or employee ID already exists', 409);
  }

  const employee = await Employee.create({
    ...payload,
    employeeId,
    email: payload.email.toLowerCase(),
    department: payload.department || null,
    designation: payload.designation || null,
    reportingManager: payload.reportingManager || null,
  });

  // Initialize leave balance for the current year
  const settings = await OrganizationSettings.findOne();
  const quotas = settings?.defaultLeaveQuotas || { Casual: 12, Sick: 10, Earned: 15 };
  await LeaveBalance.create({
    employee: employee._id,
    year: new Date().getFullYear(),
    casual: { total: quotas.Casual, used: 0 },
    sick: { total: quotas.Sick, used: 0 },
    earned: { total: quotas.Earned, used: 0 },
  });

  // Optionally create linked user account
  if (payload.createAccount && payload.password) {
    const userExists = await User.findOne({ email: employee.email });
    if (!userExists) {
      const user = await User.create({
        name: `${employee.firstName} ${employee.lastName}`,
        email: employee.email,
        password: payload.password,
        role: payload.role || ROLES.EMPLOYEE,
        employee: employee._id,
      });
      employee.user = user._id;
      employee.accountPassword = payload.password;
      await employee.save();
    }
  }

  return Employee.findById(employee._id)
    .populate('department', 'name code')
    .populate('designation', 'title level')
    .populate('reportingManager', 'employeeId firstName lastName');
};

export const updateEmployee = async (user, id, payload) => {
  if (![ROLES.SUPER_ADMIN, ROLES.HR_ADMIN].includes(user.role)) {
    throw new AppError('Only HR Admin or Super Admin can modify employee records', 403);
  }

  const emp = await Employee.findById(id);
  if (!emp) throw new AppError('Employee not found', 404);

  const fields = { ...payload };
  const newLoginPassword = fields.password;
  const requestedRole = fields.role;
  const createAccount = fields.createAccount;
  delete fields.password;
  delete fields.role;
  delete fields.createAccount;

  if (fields.department === '') fields.department = null;
  if (fields.designation === '') fields.designation = null;
  if (fields.reportingManager === '') fields.reportingManager = null;
  Object.assign(emp, fields);

  if (emp.user) {
    const linkedUser = await User.findById(emp.user).select('+password');
    if (linkedUser) {
      let userChanged = false;
      if (newLoginPassword && newLoginPassword.trim().length > 0) {
        if (newLoginPassword.trim().length < 8) {
          throw new AppError('Login password must be at least 8 characters', 400);
        }
        linkedUser.password = newLoginPassword;
        emp.accountPassword = newLoginPassword;
        userChanged = true;
      }
      if (requestedRole && linkedUser.role !== requestedRole) {
        linkedUser.role = requestedRole;
        userChanged = true;
      }
      if (userChanged) {
        await linkedUser.save();
      }
    }
  } else if (createAccount && newLoginPassword && newLoginPassword.trim().length > 0) {
    if (newLoginPassword.trim().length < 8) {
      throw new AppError('Login password must be at least 8 characters', 400);
    }
    const userExists = await User.findOne({ email: emp.email.toLowerCase() });
    if (userExists) {
      throw new AppError('A user account with this email already exists', 409);
    }
    const newUser = await User.create({
      name: `${emp.firstName} ${emp.lastName}`,
      email: emp.email.toLowerCase(),
      password: newLoginPassword,
      role: requestedRole || ROLES.EMPLOYEE,
      employee: emp._id,
    });
    emp.user = newUser._id;
    emp.accountPassword = newLoginPassword;
  }

  await emp.save();

  return Employee.findById(emp._id)
    .populate('department', 'name code')
    .populate('designation', 'title level')
    .populate('reportingManager', 'employeeId firstName lastName')
    .populate('user', 'role isActive lastLogin');
};

export const deleteEmployee = async (id) => {
  const emp = await Employee.findByIdAndDelete(id);
  if (!emp) throw new AppError('Employee not found', 404);
  if (emp.user) {
    await User.findByIdAndUpdate(emp.user, { isActive: false, employee: null });
  }
  return emp;
};
