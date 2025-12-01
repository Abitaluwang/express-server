import { Request, Response } from 'express';
import { UserService } from '../services/user';
// import { IUser } from '../models/user';

export class userController {
    private userService: UserService;

    constructor() {
        this.userService = new UserService();
    }

    // GET /users
    async getAllUsers(req: Request, res: Response): Promise<void> {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const users = await this.userService.getAllUsers(page, limit);
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch users' });
        }
    }

    // GET /users/:id
    async getUserById(req: Request, res: Response): Promise<void> {
        try {
            const user = await this.userService.getUserById(req.params.id);
            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }
            res.json(user);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch user' });
        }
    }

    // POST /users
    async createUser(req: Request, res: Response): Promise<void> {
    try {
        const { firstName, lastName, email, password, phoneNumber, role, adminSecret } = req.body;

        // 1️⃣ Validate name
        if (!firstName || !lastName) {
            res.status(400).json({ error: 'First and last name are required' });
            return;
        }

        const nameRegex = /^[A-Za-z\s]{2,30}$/;
        if (!nameRegex.test(firstName) || !nameRegex.test(lastName)) {
            res.status(400).json({ error: 'Invalid name format' });
            return;
        }

        // 2️⃣ Validate mobile number
        const mobileRegex = /^[6-9]\d{9}$/;
        if (phoneNumber && !mobileRegex.test(phoneNumber)) {
            res.status(400).json({ error: 'Invalid phone number format' });
            return;
        }

        // 3️⃣ Check for existing user
        const existingUser = await this.userService.getUserByEmail(email);
        if (existingUser) {
            res.status(409).json({ error: 'User already exists' });
            return;
        }

        // 4️⃣ Restrict admin creation
        if (role === 'admin' && adminSecret !== process.env.ADMIN_SECRET_KEY) {
            res.status(403).json({ error: 'Invalid admin secret key' });
            return;
        }

        // 5️⃣ Create user
        const newUser = await this.userService.createUser({
            firstName,
            lastName,
            email,
            password,
            phoneNumber,
            role: role || 'user',
        });

        // 6️⃣ Send success response
        res.status(201).json({
            message: 'Registration successful',
            user: {
                id: newUser._id,
                name: `${newUser.firstName} ${newUser.lastName}`,
                email: newUser.email,
                role: newUser.role,
            },
        });

    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Failed to register user' });
    }
}
// POST /users/login
async loginUser(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;
    console.log("📥 Login request:", { email, password });

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    // Find user by email
    const user = await this.userService.getUserByEmail(email);
        console.log("📦 User fetched from DB:", user);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // ✅ Add debug logs here
    console.log('Email sent:', email);
    console.log('Password sent:', password);
    console.log('Stored hashed password:', user.password);
    // Validate password
    const isPasswordValid = await this.userService.validatePassword(user, password);
        console.log("✅ Password valid:", isPasswordValid);

    if (!isPasswordValid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Generate JWT token
    const token = user.generateAuthToken();

    // Update last login time
    user.lastLogin = new Date();
    await user.save();

    // Response structure
    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
}

    // PUT /users/:id
    async updateUser(req: Request, res: Response): Promise<void> {
        try {
            const updatedUser = await this.userService.updateUser(
                req.params.id,
                req.body
            );
            if (!updatedUser) {
                res.status(404).json({ error: 'User not found' });
                return;
            }
            res.json(updatedUser);
        } catch (error) {
            res.status(400).json({ error: 'Failed to update user' });
        }
    }

    // DELETE /users/:id
    async deleteUser(req: Request, res: Response): Promise<void> {
        try {
            const user = await this.userService.deleteUser(req.params.id);
            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }
            res.status(204).send();
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete user' });
        }
    }

    // POST /users/search
    async searchUsers(req: Request, res: Response): Promise<void> {
        try {
            const { query } = req.body;
            if (!query) {
                res.status(400).json({ error: 'Search query is required' });
                return;
            }
            const users = await this.userService.searchUsers(query);
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: 'Failed to search users' });
        }
    }

    // PATCH /users/:id/soft-delete
    async softDeleteUser(req: Request, res: Response): Promise<void> {
        try {
            const user = await this.userService.softDeleteUser(req.params.id);
            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }
            res.json(user);
        } catch (error) {
            res.status(500).json({ error: 'Failed to soft delete user' });
        }
    }
}
