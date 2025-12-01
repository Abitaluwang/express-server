# Express Server Application

## Project Structure
```
express-server/
├── src/                          # Source code
│   ├── config/                   # Configuration files
│   ├── types/                    # TypeScript type definitions
│   ├── middlewares/              # Custom middleware functions
│   ├── controllers/              # Request handlers
│   ├── models/                   # Database models
│   ├── services/                 # Business logic
│   ├── routes/                   # Route definitions
│   ├── utils/                    # Utility functions
│   ├── server.ts                 # Express app initialization
│   └── index.ts                  # Application entry point
├── tests/                        # Test files
└── ...                          # Config files
```

## Getting Started

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Set up environment variables:
- Copy .env.example to .env
- Update the variables as needed

3. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

## Available Scripts

- \`npm run dev\`: Start development server
- \`npm run build\`: Build for production
- \`npm start\`: Start production server
- \`npm test\`: Run tests
- \`npm run lint\`: Run linting

## Environment Variables

- \`PORT\`: Server port (default: 3000)
- \`NODE_ENV\`: Environment (development/production)
- \`MONGODB_URI\`: MongoDB connection string
- \`JWT_SECRET\`: JWT secret key

## API Endpoints

### Users
- GET /api/users - Get all users
- GET /api/users/:id - Get user by ID
- POST /api/users - Create new user
- PUT /api/users/:id - Update user
- DELETE /api/users/:id - Delete user
- POST /api/users/search - Search users
- PATCH /api/users/:id/soft-delete - Soft delete user

### Todos
- GET /api/todos - Get all todos
- GET /api/todos/:id - Get todo by ID
- POST /api/todos - Create new todo
- PUT /api/todos/:id - Update todo
- DELETE /api/todos/:id - Delete todo