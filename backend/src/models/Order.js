import mongoose from 'mongoose';
import { FORMATS } from '../config/constants.js';

const orderItemSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    // Snapshot of the book at checkout, so history stays correct if the catalog changes
    title: { type: String, required: true },
    author: { type: String, required: true },
    format: { type: String, enum: FORMATS, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitFee: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    totalFee: { type: Number, required: true, min: 0 },
    orderDate: { type: Date, required: true, default: Date.now },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'returned'], default: 'active', index: true },
    returnedAt: Date,
    emailSent: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

orderSchema.virtual('isOverdue').get(function isOverdue() {
  return this.status === 'active' && this.dueDate < new Date();
});

export const Order = mongoose.model('Order', orderSchema);
