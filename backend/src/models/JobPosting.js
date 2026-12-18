import mongoose from 'mongoose';

const jobPostingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 120,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    designation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Designation',
      default: null,
    },
    employmentType: {
      type: String,
      enum: ['Full-Time', 'Part-Time', 'Contract', 'Intern'],
      default: 'Full-Time',
    },
    location: {
      type: String,
      default: 'Remote / Hybrid',
      trim: true,
    },
    salaryRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    requirements: [{ type: String, trim: true }],
    openings: {
      type: Number,
      default: 1,
      min: 1,
    },
    status: {
      type: String,
      enum: ['Open', 'Closed', 'On Hold'],
      default: 'Open',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    closingDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

jobPostingSchema.index({ status: 1, department: 1 });

export default mongoose.model('JobPosting', jobPostingSchema);
