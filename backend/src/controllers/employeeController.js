import * as employeeService from '../services/employeeService.js';
import Employee from '../models/Employee.js';
import { sendSuccess, getPagination, buildPaginationMeta } from '../utils/apiResponse.js';
import { logAudit } from '../utils/auditLogger.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { ROLES } from '../config/constants.js';

export const getEmployees = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { employees, total } = await employeeService.listEmployees(req.user, req.query, pagination);
    return sendSuccess(
      res,
      200,
      'Employees fetched',
      employees,
      buildPaginationMeta(total, pagination.page, pagination.limit)
    );
  } catch (err) {
    next(err);
  }
};

export const getMyProfile = async (req, res, next) => {
  try {
    if (!req.user.employee) {
      throw new AppError('No employee profile linked to your account', 404);
    }
    const emp = await employeeService.getEmployeeById(req.user, req.user.employee._id);
    return sendSuccess(res, 200, 'Profile fetched', emp);
  } catch (err) {
    next(err);
  }
};

export const getEmployee = async (req, res, next) => {
  try {
    const emp = await employeeService.getEmployeeById(req.user, req.params.id);
    return sendSuccess(res, 200, 'Employee fetched', emp);
  } catch (err) {
    next(err);
  }
};

export const createEmployee = async (req, res, next) => {
  try {
    const emp = await employeeService.createEmployee(req.body);
    await logAudit({
      actor: req.user._id,
      action: 'EMPLOYEE_CREATED',
      module: 'Employees',
      targetId: emp._id,
      details: { employeeId: emp.employeeId, email: emp.email },
      req,
    });
    return sendSuccess(res, 201, 'Employee created successfully', emp);
  } catch (err) {
    next(err);
  }
};

export const updateEmployee = async (req, res, next) => {
  try {
    const emp = await employeeService.updateEmployee(req.user, req.params.id, req.body);
    await logAudit({
      actor: req.user._id,
      action: 'EMPLOYEE_UPDATED',
      module: 'Employees',
      targetId: emp._id,
      req,
    });
    return sendSuccess(res, 200, 'Employee updated successfully', emp);
  } catch (err) {
    next(err);
  }
};

export const deleteEmployee = async (req, res, next) => {
  try {
    const emp = await employeeService.deleteEmployee(req.params.id);
    await logAudit({
      actor: req.user._id,
      action: 'EMPLOYEE_DELETED',
      module: 'Employees',
      targetId: emp._id,
      details: { employeeId: emp.employeeId },
      req,
    });
    return sendSuccess(res, 200, 'Employee deleted successfully');
  } catch (err) {
    next(err);
  }
};

export const uploadEmployeePhoto = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('Please upload an image file', 400);
    const targetId = req.params.id;
    if (req.user.role === ROLES.EMPLOYEE && String(req.user.employee?._id) !== targetId) {
      throw new AppError('Access denied', 403);
    }

    const photoUrl = `/uploads/photos/${req.file.filename}`;
    const emp = await Employee.findByIdAndUpdate(targetId, { photoUrl }, { new: true });
    if (!emp) throw new AppError('Employee not found', 404);

    return sendSuccess(res, 200, 'Photo uploaded successfully', { photoUrl: emp.photoUrl });
  } catch (err) {
    next(err);
  }
};

export const uploadEmployeeDocument = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('Please upload a document file', 400);
    const emp = await Employee.findById(req.params.id);
    if (!emp) throw new AppError('Employee not found', 404);

    const doc = {
      title: req.body.title || req.file.originalname,
      fileUrl: `/uploads/documents/${req.file.filename}`,
      fileType: req.file.mimetype,
    };

    emp.documents.push(doc);
    await emp.save();

    return sendSuccess(res, 201, 'Document uploaded successfully', emp.documents);
  } catch (err) {
    next(err);
  }
};
