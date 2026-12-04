import mongoose from 'mongoose';

export const SYMPTOM_OPTIONS = [
  'cramps',
  'acne',
  'fatigue',
  'bloating',
  'hirsutism',
  'hair_loss',
  'cravings',
  'headache',
  'pelvic_pain',
  'breast_tenderness',
];

const symptomLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: [true, 'Log date is required'],
    },
    symptoms: {
      type: [String],
      default: [],
    },
    painLevel: { type: Number, min: 0, max: 10, default: 2 },
    energyLevel: { type: Number, min: 1, max: 5, default: 3 },
    mood: {
      type: String,
      enum: ['calm', 'happy', 'anxious', 'irritable', 'low', 'focused'],
      default: 'calm',
    },
    sleepHours: { type: Number, min: 0, max: 24, default: 7.5 },
    stressLevel: { type: Number, min: 1, max: 5, default: 2 },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

symptomLogSchema.index({ userId: 1, date: -1 });

export const SymptomLog = mongoose.model('SymptomLog', symptomLogSchema);

