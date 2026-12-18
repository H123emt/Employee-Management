import * as departmentService from '../services/departmentService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { logAudit } from '../utils/auditLogger.js';

export const getDepartments = async (req, res, next) => {
  try {
    const data = await departmentService.listDepartments(req.query);
    return sendSuccess(res, 200, 'Departments fetched', data);
  } catch (err) {
    next(err);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const dept = await departmentService.createDepartment(req.body);
    await logAudit({ actor: req.user._id, action: 'DEPARTMENT_CREATED', module: 'Departments', targetId: dept._id, details: { name: dept.name }, req });
    return sendSuccess(res, 201, 'Department created', dept);
  } catch (err) {
    next(err);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const dept = await departmentService.updateDepartment(req.params.id, req.body);
    await logAudit({ actor: req.user._id, action: 'DEPARTMENT_UPDATED', module: 'Departments', targetId: dept._id, details: req.body, req });
    return sendSuccess(res, 200, 'Department updated', dept);
  } catch (err) {
    next(err);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    await departmentService.deleteDepartment(req.params.id);
    await logAudit({ actor: req.user._id, action: 'DEPARTMENT_DELETED', module: 'Departments', targetId: req.params.id, req });
    return sendSuccess(res, 200, 'Department deleted');
  } catch (err) {
    next(err);
  }
};

export const getDesignations = async (req, res, next) => {
  try {
    const data = await departmentService.listDesignations({ departmentId: req.query.department });
    return sendSuccess(res, 200, 'Designations fetched', data);
  } catch (err) {
    next(err);
  }
};

export const createDesignation = async (req, res, next) => {
  try {
    const desig = await departmentService.createDesignation(req.body);
    await logAudit({ actor: req.user._id, action: 'DESIGNATION_CREATED', module: 'Departments', targetId: desig._id, details: { title: desig.title }, req });
    return sendSuccess(res, 201, 'Designation created', desig);
  } catch (err) {
    next(err);
  }
};

export const updateDesignation = async (req, res, next) => {
  try {
    const desig = await departmentService.updateDesignation(req.params.id, req.body);
    return sendSuccess(res, 200, 'Designation updated', desig);
  } catch (err) {
    next(err);
  }
};

export const deleteDesignation = async (req, res, next) => {
  try {
    await departmentService.deleteDesignation(req.params.id);
    return sendSuccess(res, 200, 'Designation deleted');
  } catch (err) {
    next(err);
  }
};
