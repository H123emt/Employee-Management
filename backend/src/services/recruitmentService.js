import JobPosting from '../models/JobPosting.js';
import Candidate from '../models/Candidate.js';
import Interview from '../models/Interview.js';
import { AppError } from '../middleware/errorMiddleware.js';

export const listJobs = async (query) => {
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.department) filter.department = query.department;
  if (query.search) filter.title = { $regex: query.search, $options: 'i' };

  return JobPosting.find(filter)
    .populate('department', 'name code')
    .populate('designation', 'title')
    .sort({ createdAt: -1 });
};

export const createJob = async (userId, payload) => {
  return JobPosting.create({ ...payload, postedBy: userId });
};

export const updateJob = async (id, payload) => {
  const job = await JobPosting.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!job) throw new AppError('Job posting not found', 404);
  return job;
};

export const deleteJob = async (id) => {
  const job = await JobPosting.findByIdAndDelete(id);
  if (!job) throw new AppError('Job posting not found', 404);
  return job;
};

export const listCandidates = async (query) => {
  const filter = {};
  if (query.jobPosting) filter.jobPosting = query.jobPosting;
  if (query.status) filter.status = query.status;
  if (query.search) {
    filter.$or = [
      { firstName: { $regex: query.search, $options: 'i' } },
      { lastName: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ];
  }
  return Candidate.find(filter)
    .populate('jobPosting', 'title department status')
    .sort({ createdAt: -1 });
};

export const createCandidate = async (payload, file) => {
  const resumeUrl = file ? `/uploads/resumes/${file.filename}` : payload.resumeUrl || '';
  return Candidate.create({ ...payload, resumeUrl });
};

export const updateCandidateStatus = async (id, { status, notes }) => {
  const candidate = await Candidate.findByIdAndUpdate(
    id,
    { status, ...(notes !== undefined ? { notes } : {}) },
    { new: true, runValidators: true }
  );
  if (!candidate) throw new AppError('Candidate not found', 404);
  return candidate;
};

export const listInterviews = async (query) => {
  const filter = {};
  if (query.candidate) filter.candidate = query.candidate;
  if (query.status) filter.status = query.status;
  return Interview.find(filter)
    .populate('candidate', 'firstName lastName email status')
    .populate('jobPosting', 'title')
    .populate('interviewer', 'employeeId firstName lastName email')
    .sort({ scheduledAt: 1 });
};

export const scheduleInterview = async (payload) => {
  const interview = await Interview.create(payload);
  await Candidate.findByIdAndUpdate(payload.candidate, { status: 'Interview' });
  return interview;
};

export const updateInterview = async (id, payload) => {
  const interview = await Interview.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!interview) throw new AppError('Interview not found', 404);
  return interview;
};
