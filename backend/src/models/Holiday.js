import mongoose from 'mongoose';

const holidaySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Holiday name is required'],
      trim: true,
      maxlength: 120,
    },
    date: {
      type: Date,
      required: [true, 'Holiday date is required'],
    },
    type: {
      type: String,
      enum: ['Public', 'Company', 'Optional'],
      default: 'Public',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

holidaySchema.index({ date: 1 }, { unique: true });

export default mongoose.model('Holiday', holidaySchema);
