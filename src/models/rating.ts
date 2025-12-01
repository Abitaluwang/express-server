import mongoose, { Schema, Document } from "mongoose";

// Interface for Rating document
export interface IRating extends Document {
  book: mongoose.Types.ObjectId; 
  user: {
    name: string;
    mobileNumber: string;
  };
  ratingValue: number;
  review?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ratingSchema = new Schema<IRating>(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: [true, "Book reference is required"],
    },

    user: {
      name: {
        type: String,
        required: [true, "User name is required"],
        trim: true,
        minlength: [3, "Name must be at least 3 characters long"],
      },
      mobileNumber: {
        type: String,
        required: [true, "Mobile number is required"],
        trim: true,
        match: [/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number"],
      },
    },

    ratingValue: {
      type: Number,
      required: [true, "Rating value is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },

    review: {
      type: String,
      trim: true,
      maxlength: [1000, "Review cannot exceed 1000 characters"],
    },
  },
  { timestamps: true }
);

// ✅ Prevent duplicate rating from same mobile for same book
ratingSchema.index({ book: 1, "user.mobileNumber": 1 }, { unique: true });

export default mongoose.model<IRating>("Rating", ratingSchema);
