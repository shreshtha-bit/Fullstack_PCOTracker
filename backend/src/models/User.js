import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    age: { type: Number, min: 13, max: 90 },
    heightCm: { type: Number, min: 100, max: 240 },
    weightKg: { type: Number, min: 25, max: 300 },
    pcosPhenotype: {
      type: String,
      enum: ['insulin-resistant', 'inflammatory', 'adrenal', 'post-pill', 'unsure'],
      default: 'unsure',
    },
    targetCycleDays: { type: Number, min: 21, max: 60, default: 30 },
    waterGoalMl: { type: Number, min: 500, max: 6000, default: 2500 },
    supplementsPlan: {
      type: [String],
      default: ['Myo-Inositol', 'Vitamin D3', 'Omega-3'],
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

export const User = mongoose.model('User', userSchema);

