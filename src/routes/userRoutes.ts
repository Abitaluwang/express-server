import { Router } from 'express';
import { userController } from '../controllers/userController';
// import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router(); 
const controller = new userController();

// Apply auth middleware to all routes except login and register

// router.use(authMiddleware);

// GET /api/users - Get all users
router.get('/', (req, res) => controller.getAllUsers(req, res));

// GET /api/users/:id - Get a specific user
router.get('/:id', (req, res) => controller.getUserById(req, res));

// POST /api/users - Create a new user
router.post('/', (req, res) => controller.createUser(req, res));

// PUT /api/users/:id - Update a user
router.put('/:id', (req, res) => controller.updateUser(req, res));

// DELETE /api/users/:id - Delete a user
router.delete('/:id', (req, res) => controller.deleteUser(req, res));

// POST /api/users/search - Search users
router.post('/search', (req, res) => controller.searchUsers(req, res));

// PATCH /api/users/:id/soft-delete - Soft delete a user
router.patch('/:id/soft-delete', (req, res) => controller.softDeleteUser(req, res));

router.post('/login', (req, res) => controller.loginUser(req, res));

export default router;
