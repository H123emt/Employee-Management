import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    targetDate: { type: Date },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed'],
      default: 'Not Started',
    },
  },
  { _id: true }
);

const performanceReviewSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },
    reviewPeriod: {
      type: String,
      required: true,
      trim: true, // e.g. "Q4 2026" or "2026 Annual"
    },
    goals: [goalSchema],
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    strengths: {
      type: String,
      trim: true,
    },
    areasOfImprovement: {
      type: String,
      trim: true,
    },
    managerFeedback: {
      type: String,
      trim: true,
    },
    employeeComments: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Draft', 'In Progress', 'Submitted', 'Acknowledged'],
      default: 'In Progress',
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

performanceReviewSchema.index({ employee: 1, reviewPeriod: 1 });

export default mongoose.model('PerformanceReview', performanceReviewSchema);
