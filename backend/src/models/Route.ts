import mongoose, { Schema, Document } from 'mongoose';

export interface IStop {
  name: string;
  coords: { lat: number; lng: number };
  order: number;
  enabled: boolean;
}

export interface IRoute extends Document {
  driverId: string;
  name: string;
  description?: string;
  stops: IStop[];
  active: boolean;
  createdAt: Date;
}

const StopSchema: Schema = new Schema({
  name: String,
  coords: { lat: Number, lng: Number },
  order: Number,
  enabled: { type: Boolean, default: true }
});

const RouteSchema: Schema = new Schema({
  driverId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: String,
  stops: [StopSchema],
  active: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IRoute>('Route', RouteSchema);
