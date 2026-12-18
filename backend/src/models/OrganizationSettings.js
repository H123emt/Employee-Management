import mongoose from 'mongoose';

const organizationSettingsSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      default: 'Employee Management System',
      trim: true,
    },
    companyEmail: {
      type: String,
      default: 'hr@ems.local',
      trim: true,
    },
    workStartTime: {
      type: String,
      default: '09:00',
    },
    workEndTime: {
      type: String,
      default: '18:00',
    },
    lateThresholdMinutes: {
      type: Number,
      default: 15,
    },
    defaultLeaveQuotas: {
      Casual: { type: Number, default: 12 },
      Sick: { type: Number, default: 10 },
      Earned: { type: Number, default: 15 },
    },
    currency: {
      type: String,
      default: 'USD',
    },
  },
  { timestamps: true }
);

export default mongoose.model('OrganizationSettings', organizationSettingsSchema);
