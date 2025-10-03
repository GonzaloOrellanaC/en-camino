import mongoose, { Schema, Document } from 'mongoose';

export interface IRequest extends Document {
  passengerId: string;
  stopId: string;
  routeId: string;
  status: 'requested' | 'accepted' | 'picked' | 'cancelled';
  createdAt: Date;
  acceptedBy?: string;
}

const RequestSchema: Schema = new Schema({
  passengerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  stopId: { type: Schema.Types.ObjectId, required: true },
  routeId: { type: Schema.Types.ObjectId, ref: 'Route', required: true },
  status: { type: String, enum: ['requested', 'accepted', 'picked', 'cancelled'], default: 'requested' },
  createdAt: { type: Date, default: Date.now },
  acceptedBy: { type: Schema.Types.ObjectId, ref: 'User' }
});

export default mongoose.model<IRequest>('Request', RequestSchema);
