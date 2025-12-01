import mongoose, { Schema, Document } from 'mongoose';

export enum BookStatus {
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVED = 'APPROVED',
  PUBLISHED = 'PUBLISHED',
}

export interface IBook extends Document {
  title: string;
  description: string;
  metadata: {
    pages: number;
    publishedYear: number;
    language: string;
  };
  status: BookStatus;
  price: number;
  publishDate: Date;
  userId: mongoose.Types.ObjectId; // who created the book
  isbn: string;
  genre: string[];
  rating: number;
  reviews: Array<{
    user: mongoose.Types.ObjectId;
    rating: number;
    comment: string;
    createdAt: Date;
  }>;
  coverImage: string; // URL to cover image 
  submittedAt: Date | null;
  approvedAt: Date | null;
  rejectedAt: Date | null;         // NEW: rejection timestamp
  rejectionReason: string | null;  // NEW: rejection reason
  pageCount: number;
  pages: Array<{
    pageNumber: number;
    content: string;
  }>; 
}

const bookSchema = new Schema<IBook>(
  {
    title: { type: String, required: true, trim: true, minlength: 2 },
    description: { type: String, required: true, maxlength: 1000 },
    coverImage: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    metadata: { publishedYear: Number, pages: Number, language: String },
    status: {
      type: String,
      enum: Object.values(BookStatus),
      default: BookStatus.DRAFT,
    },
    submittedAt: { type: Date, default: null },
    approvedAt: { type: Date, default: null },
       rejectedAt: { type: Date, default: null },           // NEW
    rejectionReason: { type: String, default: null },    // NEW
    pageCount: { type: Number, required: true, min: 1 },
    pages: [{ pageNumber: Number, content: String }],
    price: { type: Number, required: true, min: 0 },
    publishDate: { type: Date, default: Date.now },
    isbn: { type: String, required: true, unique: true, trim: true },
    genre: [{ type: String, required: true }],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Indexes
bookSchema.index({ genre: 1 });
bookSchema.index({ rating: -1 });
bookSchema.index({ status: 1, publishDate: -1 });

// Average rating calculation
bookSchema.pre<IBook>('save', function (next) {
  if (this.reviews?.length) {
    const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
    this.rating = total / this.reviews.length;
  }
  next();
});

export const Book = mongoose.model<IBook>('Book', bookSchema);
