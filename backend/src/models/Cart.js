import mongoose from 'mongoose';
import { FORMATS, MAX_QTY_PER_ITEM } from '../config/constants.js';

const cartItemSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  format: { type: String, enum: FORMATS, required: true },
  quantity: { type: Number, required: true, min: 1, max: MAX_QTY_PER_ITEM },
});

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

export const Cart = mongoose.model('Cart', cartSchema);
