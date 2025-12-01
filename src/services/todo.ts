import { Todo, ITodo } from '../models/todo';
import mongoose from 'mongoose';

export class TodoService {
    // Create a new todo
    async createTodo(todoData: Partial<ITodo>): Promise<ITodo> {
        const todo = new Todo(todoData);
        return await todo.save();
    }

    // Get todo by ID
    async getTodoById(todoId: string): Promise<ITodo | null> {
        return await Todo.findById(todoId)
            .populate('createdBy', 'firstName lastName email')
            .populate('assignedTo', 'firstName lastName email');
    }

    // Get all todos with filtering and pagination
    async getAllTodos(filters: {
        createdBy?: string;
        assignedTo?: string;
        status?: string;
        priority?: string;
        category?: string;
        isDeleted?: boolean;
        completed?: boolean;
    } = {}, page: number = 1, limit: number = 10): Promise<{ todos: ITodo[]; total: number; }> {
        const query: any = { ...filters };
        
        // Add isDeleted filter if not specifically querying for deleted items
        if (filters.isDeleted === undefined) {
            query.isDeleted = false;
        }

        const skip = (page - 1) * limit;

        const [todos, total] = await Promise.all([
            Todo.find(query)
                .populate('createdBy', 'firstName lastName email')
                .populate('assignedTo', 'firstName lastName email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Todo.countDocuments(query)
        ]);

        return { todos, total };
    }

    // Update todo
    async updateTodo(todoId: string, updateData: Partial<ITodo>): Promise<ITodo | null> {
        return await Todo.findByIdAndUpdate(
            todoId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).populate('createdBy assignedTo');
    }

    // Delete todo (hard delete)
    async deleteTodo(todoId: string): Promise<ITodo | null> {
        return await Todo.findByIdAndDelete(todoId);
    }

    // Soft delete todo
    async softDeleteTodo(todoId: string): Promise<ITodo | null> {
        return await Todo.findByIdAndUpdate(
            todoId,
            { isDeleted: true },
            { new: true }
        );
    }

    // Complete todo
    async completeTodo(todoId: string): Promise<ITodo | null> {
        return await Todo.findByIdAndUpdate(
            todoId,
            { 
                completed: true,
                status: 'completed',
                completedAt: new Date()
            },
            { new: true }
        ).populate('createdBy assignedTo');
    }

    // Get todos by user (either created or assigned)
    async getUserTodos(userId: string, type: 'created' | 'assigned' = 'created'): Promise<ITodo[]> {
        const query = type === 'created' 
            ? { createdBy: userId, isDeleted: false }
            : { assignedTo: userId, isDeleted: false };

        return await Todo.find(query)
            .populate('createdBy', 'firstName lastName email')
            .populate('assignedTo', 'firstName lastName email')
            .sort({ createdAt: -1 });
    }

    // Search todos
    async searchTodos(searchQuery: string): Promise<ITodo[]> {
        return await Todo.find({
            isDeleted: false,
            $or: [
                { title: { $regex: searchQuery, $options: 'i' } },
                { description: { $regex: searchQuery, $options: 'i' } },
                { category: { $regex: searchQuery, $options: 'i' } },
                { tags: { $in: [new RegExp(searchQuery, 'i')] } }
            ]
        })
        .populate('createdBy', 'firstName lastName email')
        .populate('assignedTo', 'firstName lastName email')
        .sort({ createdAt: -1 });
    }

    // Get todos by due date range
    async getTodosByDueDate(startDate: Date, endDate: Date): Promise<ITodo[]> {
        return await Todo.find({
            isDeleted: false,
            dueDate: {
                $gte: startDate,
                $lte: endDate
            }
        })
        .populate('createdBy', 'firstName lastName email')
        .populate('assignedTo', 'firstName lastName email')
        .sort({ dueDate: 1 });
    }
}
