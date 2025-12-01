import mongoose,{Schema, Document} from "mongoose";

export interface IReview extends Document {
    bookId: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    rating: number;
    comment: string;
    createdAt: Date;
}

const reviewSchema = new Schema<IReview>(
    {
        bookId: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, required: true, maxlength: 1000 },
    },
    {
timestamps: { createdAt: 'true', updatedAt: false },
    },
);
export const Review = mongoose.model<IReview>('Review', reviewSchema);