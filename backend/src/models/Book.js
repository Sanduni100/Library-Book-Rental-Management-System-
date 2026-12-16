import mongoose from 'mongoose';
import { CATEGORIES, FORMATS } from '../config/constants.js';

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    author: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    formats: {
      type: [{ type: String, enum: FORMATS }],
      validate: [(v) => v.length > 0, 'At least one format is required'],
      index: true,
    },
    availableCopies: { type: Number, required: true, min: 0, default: 1 },
    rentalFee: { type: Number, required: true, min: 0, default: 2.5 },
    coverImageId: { type: mongoose.Schema.Types.ObjectId }, // GridFS file id (covers.files)
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.id;
        delete ret.__v;
        delete ret.coverImageId;
        return ret;
      },
    },
  }
);

bookSchema.virtual('coverUrl').get(function coverUrl() {
  return `/api/books/${this._id}/cover`;
});

bookSchema.index({ title: 1 });

export const Book = mongoose.model('Book', bookSchema);
