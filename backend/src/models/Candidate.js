import mongoose from 'mongoose';
import { CANDIDATE_STATUS } from '../config/constants.js';

const candidateSchema = new mongoose.Schema(
  {
    jobPosting: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobPosting',
      required: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    resumeUrl: {
      type: String,
      default: '',
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(CANDIDATE_STATUS),
      default: CANDIDATE_STATUS.APPLIED,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

candidateSchema.index({ jobPosting: 1, status: 1 });
candidateSchema.index({ email: 1, jobPosting: 1 }, { unique: true });

export default mongoose.model('Candidate', candidateSchema);
