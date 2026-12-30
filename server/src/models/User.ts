import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export interface UserRecord {
  name: string;
  email: string;
  password?: string;
  googleSub?: string;
  role: 'admin' | 'operator';
  notifications: Record<'success' | 'failure' | 'warning', boolean>;
  lastLogin?: Date;
}

interface UserMethods {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export type UserDocument = mongoose.HydratedDocument<UserRecord, UserMethods>;
type UserModel = mongoose.Model<UserRecord, object, UserMethods>;
const userSchema = new mongoose.Schema<UserRecord, UserModel, UserMethods>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: function (this: UserRecord) { return !this.googleSub; },
      select: false, // ensures password is not returned in queries by default
    },
    googleSub: {
      type: String,
      unique: true,
      sparse: true,
      immutable: true,
    },
    role: {
      type: String,
      enum: ['admin', 'operator'],
      default: 'operator',
    },
    notifications: {
      success: { type: Boolean, default: true },
      failure: { type: Boolean, default: true },
      warning: { type: Boolean, default: true },
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true, // provides createdAt/updatedAt account activity timestamps
  }
);

// Hash password before saving with bcrypt cost 12
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Password match verification helper
userSchema.methods.comparePassword = async function (candidatePassword: string) {
  // Since password field has select: false, this.password might not be loaded in standard queries.
  // We assume the password was selected when comparePassword is called, or standard fetch selected it.
  if (!this.password) {
    throw new Error('Password field must be explicitly selected to run comparison');
  }
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<UserRecord, UserModel>('User', userSchema);
