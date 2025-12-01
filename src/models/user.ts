import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export interface IUser extends Document {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
    address?: string;
    role: 'user'| 'admin'; 
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    lastLogin?: Date;
    profilePicture?: string;
    comparePassword(candidatePassword: string): Promise<boolean>;
    generateAuthToken(): string;
}

interface IUserModel extends Model<IUser> {
    findByCredentials(email: string, password: string): Promise<IUser>;
}

const userSchema = new Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: false },
    email: { type: String, required: true, lowercase: true },
    password: { type: String, required: true, select: false  }, // hashed password
    phoneNumber: { type: String },
    address: { type: String },
    role: { type: String, enum: ['user', 'admin'], default: 'user' }, //added 'author' role
    isActive: { type: Boolean, default: true },
    profilePicture: { type: String },
    lastLogin: { type: Date },
}, {
    timestamps: true // This will automatically add createdAt and updatedAt fields
});

// Add index on email for faster queries
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({phoneNumber: 1});  // mobile number lookup

// Hash password before saving
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
};

// Method to generate JWT token
userSchema.methods. generateAuthToken= function(): string {
    return jwt.sign(
        { 
            id: this._id, 
            role: this.role,
            email: this.email 
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '1d' }
    );
};

// Static method to find user by credentials
userSchema.statics.findByCredentials = async function(email: string, password: string): Promise<IUser> {
    const user = await this.findOne({ email }).select('+password');
    
    if (!user) {
        throw new Error('Invalid login credentials');
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw new Error('Invalid login credentials');
    }
    
    return user;
};

export const User = mongoose.model<IUser, IUserModel>("User", userSchema);