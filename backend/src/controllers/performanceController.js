import * as performanceService from '../services/performanceService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getReviews = async (req, res, next) => {
  try {
    const reviews = await performanceService.listReviews(req.user, req.query);
    return sendSuccess(res, 200, 'Performance reviews fetched', reviews);
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const review = await performanceService.createReview(req.user, req.body);
    return sendSuccess(res, 201, 'Performance review created', review);
  } catch (err) {
    next(err);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const review = await performanceService.updateReview(req.user, req.params.id, req.body);
    return sendSuccess(res, 200, 'Performance review updated', review);
  } catch (err) {
    next(err);
  }
};
