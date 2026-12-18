import Department from '../models/Department.js';
import Designation from '../models/Designation.js';
import Employee from '../models/Employee.js';
import { AppError } from '../middleware/errorMiddleware.js';

export const listDepartments = async ({ search, isActive }) => {
  const filter = {};
  if (isActive !== undefined && isActive !== '') filter.isActive = isActive === 'true';
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
    ];
  }

  const departments = await Department.find(filter)
    .populate('manager', 'employeeId firstName lastName email photoUrl')
    .sort({ name: 1 })
    .lean();

  const counts = await Employee.aggregate([
    { $match: { department: { $ne: null } } },
    { $group: { _id: '$department', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

  return departments.map((d) => ({
    ...d,
    employeeCount: countMap[String(d._id)] || 0,
  }));
};

export const createDepartment = async (data) => {
  return Department.create({
    ...data,
    manager: data.manager || null,
  });
};

export const updateDepartment = async (id, data) => {
  const dept = await Department.findByIdAndUpdate(
    id,
    { ...data, manager: data.manager === '' ? null : data.manager },
    { new: true, runValidators: true }
  ).populate('manager', 'employeeId firstName lastName email');

  if (!dept) throw new AppError('Department not found', 404);
  return dept;
};

export const deleteDepartment = async (id) => {
  const empCount = await Employee.countDocuments({ department: id });
  if (empCount > 0) {
    throw new AppError('Cannot delete department with assigned employees. Reassign them first.', 400);
  }
  const dept = await Department.findByIdAndDelete(id);
  if (!dept) throw new AppError('Department not found', 404);
  await Designation.deleteMany({ department: id });
  return dept;
};

export const listDesignations = async ({ departmentId }) => {
  const filter = {};
  if (departmentId) filter.department = departmentId;
  return Designation.find(filter)
    .populate('department', 'name code')
    .sort({ title: 1 });
};

export const createDesignation = async (data) => {
  return Designation.create(data);
};

export const updateDesignation = async (id, data) => {
  const desig = await Designation.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate('department', 'name code');
  if (!desig) throw new AppError('Designation not found', 404);
  return desig;
};

export const deleteDesignation = async (id) => {
  const empCount = await Employee.countDocuments({ designation: id });
  if (empCount > 0) {
    throw new AppError('Cannot delete designation assigned to employees.', 400);
  }
  const desig = await Designation.findByIdAndDelete(id);
  if (!desig) throw new AppError('Designation not found', 404);
  return desig;
};
