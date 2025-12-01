import mongoose ,{Schema,Document}from "mongoose";

export interface IAuthor extends Document {
    userId: mongoose.Types.ObjectId;//line 27 link to user model
    name: string;
    email: string;
    bio?: string;
    authorStatus?: 'pending' | 'approved' | 'rejected'; //line 28
}

const authorSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId,
         ref: 'User',
          required: true},

    name: { type: String,
         required:[true,'Author name is required'],
        trim: true,
        minlength: [3, 'Name must be at least 3 characters long']},

    email: { type: String,
         required: [true, 'Email is required'] ,
         unique: true,
         lowercase: true,
        trim: true},
        // line 26 author specific fields
    bio: { type: String,
        maxlength: [500, 'Bio cannot exceed 500 characters'] },


authorStatus: { type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending' }
 
},
{timestamps:true}) ;

export default mongoose.model<IAuthor>("Author", authorSchema);
