import mongoose from 'mongoose';

const labResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    testDate: {
      type: Date,
      required: [true, 'Test date is required'],
    },
    lh: { type: Number, min: 0 },
    fsh: { type: Number, min: 0 },
    lhFshRatio: { type: Number, min: 0 },
    totalTestosterone: { type: Number, min: 0 },
    fastingInsulin: { type: Number, min: 0 },
    fastingGlucose: { type: Number, min: 0 },
    homaIr: { type: Number, min: 0 },
    amh: { type: Number, min: 0 },
    tsh: { type: Number, min: 0 },
    vitaminD: { type: Number, min: 0 },
    bmi: { type: Number, min: 10, max: 80 },
    notes: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

labResultSchema.index({ userId: 1, testDate: -1 });

/**
 * Automatically derives LH:FSH ratio and HOMA-IR when constituent values are present.
 */
labResultSchema.pre('save', function computeRatios(next) {
  if (typeof this.lh === 'number' && typeof this.fsh === 'number' && this.fsh > 0) {
    this.lhFshRatio = Number((this.lh / this.fsh).toFixed(2));
  }
  if (
    typeof this.fastingInsulin === 'number' &&
    typeof this.fastingGlucose === 'number' &&
    this.fastingGlucose > 0
  ) {
    this.homaIr = Number(((this.fastingInsulin * this.fastingGlucose) / 405).toFixed(2));
  }
  next();
});

export const LabResult = mongoose.model('LabResult', labResultSchema);

