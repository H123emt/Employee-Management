import * as payrollService from '../services/payrollService.js';
import { sendSuccess, getPagination, buildPaginationMeta } from '../utils/apiResponse.js';
import { logAudit } from '../utils/auditLogger.js';

export const upsertSalaryStructure = async (req, res, next) => {
  try {
    const structure = await payrollService.upsertSalaryStructure(req.body);
    await logAudit({
      actor: req.user._id,
      action: 'SALARY_STRUCTURE_UPDATED',
      module: 'Payroll',
      targetId: structure._id,
      req,
    });
    return sendSuccess(res, 200, 'Salary structure saved', structure);
  } catch (err) {
    next(err);
  }
};

export const getSalaryStructures = async (req, res, next) => {
  try {
    const list = await payrollService.listSalaryStructures(req.user);
    return sendSuccess(res, 200, 'Salary structures fetched', list);
  } catch (err) {
    next(err);
  }
};

export const generatePayroll = async (req, res, next) => {
  try {
    const generated = await payrollService.generateMonthlyPayroll(req.user._id, req.body);
    await logAudit({
      actor: req.user._id,
      action: 'PAYROLL_GENERATED',
      module: 'Payroll',
      details: { month: req.body.month, year: req.body.year, count: generated.length },
      req,
    });
    return sendSuccess(res, 201, `Payroll generated for ${generated.length} employee(s)`, generated);
  } catch (err) {
    next(err);
  }
};

export const getPayrolls = async (req, res, next) => {
  try {
    const pagination = getPagination(req.query);
    const { payrolls, total } = await payrollService.listPayrolls(req.user, req.query, pagination);
    return sendSuccess(
      res,
      200,
      'Payroll records fetched',
      payrolls,
      buildPaginationMeta(total, pagination.page, pagination.limit)
    );
  } catch (err) {
    next(err);
  }
};

export const markPaid = async (req, res, next) => {
  try {
    const payroll = await payrollService.markPayrollPaid(req.params.id, req.user._id);
    await logAudit({
      actor: req.user._id,
      action: 'PAYROLL_MARKED_PAID',
      module: 'Payroll',
      targetId: payroll._id,
      req,
    });
    return sendSuccess(res, 200, 'Payroll marked as Paid', payroll);
  } catch (err) {
    next(err);
  }
};

export const downloadPayslip = async (req, res, next) => {
  try {
    await payrollService.streamPayslipPdf(req.user, req.params.id, res);
  } catch (err) {
    next(err);
  }
};
