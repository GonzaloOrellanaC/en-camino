import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  role: 'driver' | 'passenger';
  name: string;
  phone?: string;
  email?: string;
  passwordHash?: string;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  role: { type: String, enum: ['driver', 'passenger'], required: true },
  name: { type: String, required: true },
  phone: { type: String },
  email: { type: String },
  passwordHash: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>('User', UserSchema);
