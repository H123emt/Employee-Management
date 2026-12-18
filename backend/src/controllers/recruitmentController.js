import * as recruitmentService from '../services/recruitmentService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getJobs = async (req, res, next) => {
  try {
    const jobs = await recruitmentService.listJobs(req.query);
    return sendSuccess(res, 200, 'Job postings fetched', jobs);
  } catch (err) {
    next(err);
  }
};

export const createJob = async (req, res, next) => {
  try {
    const job = await recruitmentService.createJob(req.user._id, req.body);
    return sendSuccess(res, 201, 'Job posting created', job);
  } catch (err) {
    next(err);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const job = await recruitmentService.updateJob(req.params.id, req.body);
    return sendSuccess(res, 200, 'Job posting updated', job);
  } catch (err) {
    next(err);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    await recruitmentService.deleteJob(req.params.id);
    return sendSuccess(res, 200, 'Job posting deleted');
  } catch (err) {
    next(err);
  }
};

export const getCandidates = async (req, res, next) => {
  try {
    const candidates = await recruitmentService.listCandidates(req.query);
    return sendSuccess(res, 200, 'Candidates fetched', candidates);
  } catch (err) {
    next(err);
  }
};

export const createCandidate = async (req, res, next) => {
  try {
    const candidate = await recruitmentService.createCandidate(req.body, req.file);
    return sendSuccess(res, 201, 'Candidate added', candidate);
  } catch (err) {
    next(err);
  }
};

export const updateCandidateStatus = async (req, res, next) => {
  try {
    const candidate = await recruitmentService.updateCandidateStatus(req.params.id, req.body);
    return sendSuccess(res, 200, 'Candidate status updated', candidate);
  } catch (err) {
    next(err);
  }
};

export const getInterviews = async (req, res, next) => {
  try {
    const interviews = await recruitmentService.listInterviews(req.query);
    return sendSuccess(res, 200, 'Interviews fetched', interviews);
  } catch (err) {
    next(err);
  }
};

export const scheduleInterview = async (req, res, next) => {
  try {
    const interview = await recruitmentService.scheduleInterview(req.body);
    return sendSuccess(res, 201, 'Interview scheduled', interview);
  } catch (err) {
    next(err);
  }
};

export const updateInterview = async (req, res, next) => {
  try {
    const interview = await recruitmentService.updateInterview(req.params.id, req.body);
    return sendSuccess(res, 200, 'Interview updated', interview);
  } catch (err) {
    next(err);
  }
};
