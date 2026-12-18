import PerformanceReview from '../models/PerformanceReview.js';
import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import Notification from '../models/Notification.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { ROLES } from '../config/constants.js';

export const listReviews = async (user, query) => {
  const filter = {};
  if (user.role === ROLES.EMPLOYEE) {
    filter.employee = user.employee?._id;
  } else if (user.role === ROLES.DEPARTMENT_MANAGER) {
    const managedDepts = await Department.find({ manager: user.employee?._id }).select('_id').lean();
    const teamEmployees = await Employee.find({
      $or: [
        { department: { $in: managedDepts.map((d) => d._id) } },
        { reportingManager: user.employee?._id },
        { _id: user.employee?._id },
      ],
    })
      .select('_id')
      .lean();
    filter.employee = { $in: teamEmployees.map((e) => e._id) };
  }

  if (query.employee && (user.role === ROLES.SUPER_ADMIN || user.role === ROLES.HR_ADMIN)) {
    filter.employee = query.employee;
  }
  if (query.status) filter.status = query.status;
  if (query.reviewPeriod) filter.reviewPeriod = query.reviewPeriod;

  return PerformanceReview.find(filter)
    .populate({
      path: 'employee',
      select: 'employeeId firstName lastName department designation',
      populate: [
        { path: 'department', select: 'name' },
        { path: 'designation', select: 'title' },
      ],
    })
    .populate('reviewer', 'employeeId firstName lastName')
    .sort({ createdAt: -1 });
};

export const createReview = async (user, payload) => {
  const reviewerId = payload.reviewer || user.employee?._id;
  if (!reviewerId) throw new AppError('Reviewer employee profile is required', 400);

  const review = await PerformanceReview.create({
    ...payload,
    reviewer: reviewerId,
  });

  const emp = await Employee.findById(payload.employee);
  if (emp?.user) {
    await Notification.create({
      recipient: emp.user,
      title: `New Performance Review (${payload.reviewPeriod})`,
      message: `A performance review for ${payload.reviewPeriod} has been initiated for you.`,
      category: 'Performance',
      link: '/performance',
      createdBy: user._id,
    });
  }

  return review.populate('employee', 'employeeId firstName lastName');
};

export const updateReview = async (user, id, payload) => {
  const review = await PerformanceReview.findById(id).populate('employee');
  if (!review) throw new AppError('Performance review not found', 404);

  if (user.role === ROLES.EMPLOYEE) {
    if (String(review.employee?._id) !== String(user.employee?._id)) {
      throw new AppError('Access denied', 403);
    }
    if (payload.employeeComments !== undefined) review.employeeComments = payload.employeeComments;
    if (payload.goals !== undefined) review.goals = payload.goals;
    if (payload.status === 'Acknowledged') review.status = 'Acknowledged';
  } else {
    Object.assign(review, payload);
    if (payload.status === 'Submitted' && !review.reviewedAt) {
      review.reviewedAt = new Date();
    }
  }

  await review.save();
  return review;
};
