import express, { Request, Response } from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// ------------------- EXPRESS APP SETUP ------------------- //
const app = express();
const PORT = 5000;

// ------------------- MIDDLEWARE ------------------- //
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization'
  );
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH');
  next();
});

// ------------------- CREATE UPLOADS FOLDER IF NOT EXIST ------------------- //
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
  console.log('✅ Created uploads folder');
}

// ------------------- MULTER SETUP ------------------- //
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    // Remove everything after the first dot (ignore original extension)
    const nameWithoutExt = file.originalname.replace(/\.[^/.]+$/, '');

    // Force only one .txt extension
    const finalName = `${Date.now()}-${nameWithoutExt}.txt`;

    cb(null, finalName);
  },
});
const upload = multer({ storage });

// ------------------- ROUTES ------------------- //
const router = express.Router();

// Upload book route
router.post(
  '/upload-book',
  upload.single('book'),
  (req: Request, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    res.json({
      message: 'Book uploaded successfully',
      filePath: `/uploads/${req.file.filename}`,
    });
  }
);

// Use upload routes under /api/upload
app.use('/api/upload', router);

// ------------------- STATIC FOLDER ------------------- //
app.use('/uploads', express.static(uploadDir)); // serve uploads publicly

// ------------------- MONGODB CONNECTION ------------------- //
mongoose
  .connect('mongodb://127.0.0.1:27017/todoApp')
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// ------------------- SCHEMAS & MODELS ------------------- //
const todoSchema = new mongoose.Schema({
  task: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const Todo = mongoose.model('Todo', todoSchema);
const User = mongoose.model('User', userSchema);

// ------------------- PASSWORD HASHING MIDDLEWARE ------------------- //
const hashPassword = async (req: Request, res: Response, next: Function) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ message: 'Password required' });

  try {
    const hashed = await bcrypt.hash(password, 10);
    req.body.password = hashed;
    next();
  } catch (err) {
    res.status(500).json({ message: 'Error hashing password' });
  }
};

// ------------------- AUTH ------------------- //
app.post('/signup', hashPassword, async (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ message: 'Username and password required' });

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser)
      return res.status(409).json({ message: 'Username already exists' });

    const newUser = new User({ username, password });
    await newUser.save();

    res.status(201).json({
      message: 'User created successfully',
      userId: newUser._id,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error creating user' });
  }
});

app.post('/login', async (req: Request, res: Response) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Username and password required' });

  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    res.json({ message: 'Login successful', userId: user._id });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in' });
  }
});

// ------------------- TODO CRUD ------------------- //
app.post('/todos', async (req: Request, res: Response) => {
  const { task } = req.body;
  if (!task) return res.status(400).json({ message: 'Task is required' });

  try {
    const newTodo = new Todo({ task });
    await newTodo.save();
    res.status(201).json(newTodo);
  } catch (err) {
    res.status(500).json({ message: 'Error creating todo' });
  }
});

app.get('/todos', async (_req: Request, res: Response) => {
  try {
    const todos = await Todo.find();
    res.json(todos);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching todos' });
  }
});

app.get('/todos/:id', async (req: Request, res: Response) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching todo' });
  }
});

app.put('/todos/:id', async (req: Request, res: Response) => {
  const { task, completed } = req.body;

  try {
    const updatedTodo = await Todo.findByIdAndUpdate(
      req.params.id,
      { task, completed },
      { new: true }
    );
    if (!updatedTodo)
      return res.status(404).json({ message: 'Todo not found' });
    res.json(updatedTodo);
  } catch (err) {
    res.status(500).json({ message: 'Error updating todo' });
  }
});

app.delete('/todos/:id', async (req: Request, res: Response) => {
  try {
    const deletedTodo = await Todo.findByIdAndDelete(req.params.id);
    if (!deletedTodo)
      return res.status(404).json({ message: 'Todo not found' });
    res.json({ message: 'Todo deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting todo' });
  }
});

// ------------------- START SERVER ------------------- //
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
