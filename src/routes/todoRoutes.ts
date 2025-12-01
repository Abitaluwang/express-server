import { Router } from 'express';
import { TodoController } from '../controllers/todo';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const todoController = new TodoController();

// Apply auth middleware to all routes
router.use(authMiddleware);

// GET /api/todos - Get all todos with filtering and pagination
router.get('/', (req, res) => todoController.getAllTodos(req, res));

// GET /api/todos/:id - Get a specific todo
router.get('/:id', (req, res) => todoController.getTodoById(req, res));

// POST /api/todos - Create a new todo
router.post('/', (req, res) => todoController.createTodo(req, res));

// PUT /api/todos/:id - Update a todo
router.put('/:id', (req, res) => todoController.updateTodo(req, res));

// DELETE /api/todos/:id - Delete a todo
router.delete('/:id', (req, res) => todoController.deleteTodo(req, res));

// PATCH /api/todos/:id/complete - Mark todo as complete
router.patch('/:id/complete', (req, res) => todoController.completeTodo(req, res));

// GET /api/todos/user/:userId - Get user's todos
router.get('/user/:userId', (req, res) => todoController.getUserTodos(req, res));

// POST /api/todos/search - Search todos
router.post('/search', (req, res) => todoController.searchTodos(req, res));

// GET /api/todos/due-date - Get todos by due date range
router.get('/due-date', (req, res) => todoController.getTodosByDueDate(req, res));

export default router;


