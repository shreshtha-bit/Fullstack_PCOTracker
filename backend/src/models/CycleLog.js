import mongoose from 'mongoose';

const cycleLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Period start date is required'],
    },
    endDate: {
      type: Date,
    },
    flowIntensity: {
      type: String,
      enum: ['spotting', 'light', 'moderate', 'heavy'],
      default: 'moderate',
    },
    periodDurationDays: {
      type: Number,
      min: 1,
      max: 20,
    },
    ovulationConfirmed: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

cycleLogSchema.index({ userId: 1, startDate: -1 });

cycleLogSchema.pre('save', function computeDuration(next) {
  if (this.startDate && this.endDate && this.endDate >= this.startDate) {
    const diffMs = this.endDate.getTime() - this.startDate.getTime();
    this.periodDurationDays = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
  }
  next();
});

export const CycleLog = mongoose.model('CycleLog', cycleLogSchema);

