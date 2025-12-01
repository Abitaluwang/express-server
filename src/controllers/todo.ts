import { Response } from 'express';
import { TodoService } from '../services/todo';
import { ITodo } from '../models/todo';
import { AuthenticatedRequest } from '../types/express';

export class TodoController {
    private todoService: TodoService;

    constructor() {
        this.todoService = new TodoService();
    }

    // GET /todos
    async getAllTodos(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const filters = {
                status: req.query.status as string,
                priority: req.query.priority as string,
                category: req.query.category as string,
                completed: req.query.completed === 'true',
                createdBy: req.query.createdBy as string,
                assignedTo: req.query.assignedTo as string
            };

            const todos = await this.todoService.getAllTodos(filters, page, limit);
            res.json(todos);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch todos' });
        }
    }

    // GET /todos/:id
    async getTodoById(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const todo = await this.todoService.getTodoById(req.params.id);
            if (!todo) {
                res.status(404).json({ error: 'Todo not found' });
                return;
            }
            res.json(todo);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch todo' });
        }
    }

    // POST /todos
    async createTodo(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const todoData = {
                ...req.body,
                createdBy: req.user?.id // User will be set by auth middleware
            } as Partial<ITodo>;
            
            const newTodo = await this.todoService.createTodo(todoData);
            res.status(201).json(newTodo);
        } catch (error) {
            res.status(400).json({ error: 'Failed to create todo' });
        }
    }

    // PUT /todos/:id
    async updateTodo(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const updatedTodo = await this.todoService.updateTodo(
                req.params.id,
                req.body
            );
            if (!updatedTodo) {
                res.status(404).json({ error: 'Todo not found' });
                return;
            }
            res.json(updatedTodo);
        } catch (error) {
            res.status(400).json({ error: 'Failed to update todo' });
        }
    }

    // DELETE /todos/:id
    async deleteTodo(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const todo = await this.todoService.deleteTodo(req.params.id);
            if (!todo) {
                res.status(404).json({ error: 'Todo not found' });
                return;
            }
            res.status(204).send();
        } catch (error) {
            res.status(500).json({ error: 'Failed to delete todo' });
        }
    }

    // PATCH /todos/:id/complete
    async completeTodo(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const todo = await this.todoService.completeTodo(req.params.id);
            if (!todo) {
                res.status(404).json({ error: 'Todo not found' });
                return;
            }
            res.json(todo);
        } catch (error) {
            res.status(500).json({ error: 'Failed to complete todo' });
        }
    }

    // GET /todos/user/:userId
    async getUserTodos(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const type = req.query.type as 'created' | 'assigned' || 'created';
            const todos = await this.todoService.getUserTodos(req.params.userId, type);
            res.json(todos);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch user todos' });
        }
    }

    // POST /todos/search
    async searchTodos(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            const { query } = req.body;
            if (!query) {
                res.status(400).json({ error: 'Search query is required' });
                return;
            }
            const todos = await this.todoService.searchTodos(query);
            res.json(todos);
        } catch (error) {
            res.status(500).json({ error: 'Failed to search todos' });
        }
    }

    // GET /todos/due-date
    async getTodosByDueDate(req: AuthenticatedRequest, res: Response): Promise<void> {
        try {
            if (!req.query.startDate || !req.query.endDate) {
                res.status(400).json({ error: 'Both startDate and endDate are required' });
                return;
            }

            const startDate = new Date(req.query.startDate as string);
            const endDate = new Date(req.query.endDate as string);

            if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                res.status(400).json({ error: 'Invalid date format' });
                return;
            }

            if (startDate > endDate) {
                res.status(400).json({ error: 'Start date must be before or equal to end date' });
                return;
            }

            const todos = await this.todoService.getTodosByDueDate(startDate, endDate);
            res.json({
                startDate,
                endDate,
                count: todos.length,
                todos
            });
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch todos by due date' });
        }
    }
}