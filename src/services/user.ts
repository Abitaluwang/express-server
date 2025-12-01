import { User, IUser } from '../models/user';
import bcrypt from 'bcryptjs';

export class UserService {
    // Create a new user
    async createUser(userData: Partial<IUser>): Promise<IUser> {
        if (userData.password) {
            userData.password = await bcrypt.hash(userData.password, 10);
        }
        const user = new User(userData);
        return await user.save();
    }

    // Get user by ID
    async getUserById(userId: string): Promise<IUser | null> {
        return await User.findById(userId).select('-password');
    }

    // Get user by email
    async getUserByEmail(email: string): Promise<IUser | null> {
  console.log("Finding user for email:", email);
  const user = await User.findOne({ email });
  console.log("User found:", user);
  return user;
}

    // Get all users with pagination
    async getAllUsers(page: number = 1, limit: number = 10): Promise<{ users: IUser[]; total: number; }> {
        const skip = (page - 1) * limit;
        
        const [users, total] = await Promise.all([
            User.find()
                .select('-password')
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 }),
            User.countDocuments()
        ]);

        return { users, total };
    }

    // Update user
    async updateUser(userId: string, updateData: Partial<IUser>): Promise<IUser | null> {
        // If updating password, hash it
        if (updateData.password) {
            updateData.password = await bcrypt.hash(updateData.password, 10);
        }

        return await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-password');
    }

    // Delete user
    async deleteUser(userId: string): Promise<IUser | null> {
        return await User.findByIdAndDelete(userId);
    }

    // Soft delete user
    async softDeleteUser(userId: string): Promise<IUser | null> {
        return await User.findByIdAndUpdate(
            userId,
            { isActive: false },
            { new: true }
        ).select('-password');
    }

    // Search users
    async searchUsers(query: string): Promise<IUser[]> {
        return await User.find({
            $or: [
                { firstName: { $regex: query, $options: 'i' } },
                { lastName: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } }
            ]
        }).select('-password');
    }

    // Validate password
    async validatePassword(user: IUser, password: string): Promise<boolean> {
        return await bcrypt.compare(password, user.password);
    }
}
