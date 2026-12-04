import mongoose from 'mongoose';

const mealEntrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      enum: ['low-gi', 'balanced', 'treat'],
      default: 'low-gi',
    },
    proteinGrams: { type: Number, min: 0, max: 250, default: 0 },
    fiberGrams: { type: Number, min: 0, max: 150, default: 0 },
  },
  { _id: false }
);

const wellnessLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    waterMl: { type: Number, min: 0, max: 10000, default: 0 },
    meals: { type: [mealEntrySchema], default: [] },
    supplementsTaken: { type: [String], default: [] },
    workoutType: { type: String, trim: true, maxlength: 80, default: '' },
    workoutMinutes: { type: Number, min: 0, max: 600, default: 0 },
    steps: { type: Number, min: 0, max: 100000, default: 0 },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

wellnessLogSchema.index({ userId: 1, date: -1 });

export const WellnessLog = mongoose.model('WellnessLog', wellnessLogSchema);

