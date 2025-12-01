import mongoose, { Schema, Document } from "mongoose";

export interface ITodo extends Document {
    title: string;
    description: string;
    completed: boolean;
    dueDate: Date;
    priority: 'low' | 'medium' | 'high';
    status: 'pending' | 'in-progress' | 'completed';
    category: string;
    tags: string[];
    notes: string;
    createdBy: mongoose.Types.ObjectId;
    assignedTo?: mongoose.Types.ObjectId;
    completedAt?: Date;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const todoSchema: Schema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 3
    },
    description: {
        type: String,
        default: '',
        trim: true
    },
    completed: {
        type: Boolean,
        default: false
    },
    dueDate: {
        type: Date
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'completed'],
        default: 'pending'
    },
    category: {
        type: String,
        default: 'general',
        trim: true
    },
    tags: [{
        type: String,
        trim: true
    }],
    notes: {
        type: String,
        default: '',
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    assignedTo: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    completedAt: {
        type: Date
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt fields
});

// Indexes for better query performance
todoSchema.index({ createdBy: 1 });
todoSchema.index({ assignedTo: 1 });
todoSchema.index({ dueDate: 1 });
todoSchema.index({ status: 1 });
todoSchema.index({ tags: 1 });

// Pre-save middleware to set completedAt when todo is marked as completed
todoSchema.pre('save', function(next) {
    if (this.isModified('completed') && this.completed) {
        this.completedAt = new Date();
        this.status = 'completed';
    }
    next();
});

export const Todo = mongoose.model<ITodo>("Todo", todoSchema);
