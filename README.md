# Team Task Manager

Team task management system with smart workload balancing, activity tracking, and task recommendations.

## Features

- Smart workload balancing and auto-task assignment
- Activity audit trail and timeline tracking
- Task dependencies and blocking relationships
- Real-time dashboard with team statistics
- Role-based access control (Admin/Member)
- JWT authentication and authorization
- MongoDB integration with validation

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB
- **Frontend**: React 18, React Router v6, Axios
- **Authentication**: JWT + Bcrypt
- **Database**: MongoDB with Mongoose ODM

## Prerequisites

- Node.js v14+
- MongoDB (local or Atlas)
- npm or yarn

## Installation

### Backend Setup

```bash
cd backend
npm install

# Create .env file
cp ../.env.example .env

# Edit .env with:
MONGODB_URI=mongodb://localhost:27017/task_manager
JWT_SECRET=your_secret_key_minimum_32_characters
JWT_EXPIRY=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

Start backend:
```bash
npm run dev
```

Backend runs on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`

## Project Structure

```
.
├── backend/
│   ├── config/         - Database configuration
│   ├── models/         - MongoDB schemas
│   ├── routes/         - API routes
│   ├── controllers/    - Route handlers
│   ├── services/       - Business logic
│   ├── middleware/     - Auth and validation
│   ├── utils/          - Helper functions
│   └── server.js       - Entry point
├── frontend/
│   ├── src/
│   │   ├── context/    - Auth state management
│   │   ├── pages/      - React pages
│   │   ├── services/   - API client
│   │   ├── styles/     - CSS files
│   │   └── App.js      - Main component
│   └── public/         - Static files
└── .env.example        - Environment template
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Projects
- `POST /api/projects` - Create project
- `GET /api/projects` - List user projects
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `POST /api/projects/:id/members` - Add team member
- `DELETE /api/projects/:id/members/:memberId` - Remove member
- `GET /api/projects/:id/stats` - Get project statistics

### Tasks
- `POST /api/projects/:projectId/tasks` - Create task
- `GET /api/projects/:projectId/tasks` - List tasks
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `PUT /api/tasks/:id/status` - Update task status
- `POST /api/tasks/:id/assign` - Assign task
- `DELETE /api/tasks/:id/unassign` - Unassign task
- `POST /api/tasks/:id/comments` - Add comment
- `POST /api/tasks/:id/smart-assign` - Smart assignment

### Workload
- `GET /api/workload/:projectId` - Get team workload
- `GET /api/workload/:projectId/recommendations` - Get workload recommendations
- `PUT /api/workload/:projectId/redistribute` - Redistribute tasks

## Deployment

### Environment Variables

Required variables for production:
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/task_manager
JWT_SECRET=your_production_secret_key_minimum_32_characters
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
```

### Backend Deployment

```bash
cd backend

# Install dependencies
npm install

# Set environment variables
export NODE_ENV=production

# Start server
npm start
```

For PM2:
```bash
npm install -g pm2
pm2 start server.js --name "task-manager"
pm2 startup
pm2 save
```

### Frontend Deployment

Build for production:
```bash
cd frontend
npm run build
```

Deploy `build/` folder to:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Any static hosting

## Running Tests

```bash
cd backend
npm test

cd ../frontend
npm test
```

## License

MIT
    "completedTasks": 8,
    "completionPercentage": 53,
    "overdueTasks": 2,
    "inProgressTasks": 5,
    "blockedTasks": 1,
    "teamMembers": 4,
    "avgTeamCapacity": 65,
    "daysRemaining": 45
  }
}
```

#### Get Activity Timeline
```
GET /api/projects/{projectId}/activity?limit=20
Authorization: Bearer {token}
```

#### Archive Project
```
POST /api/projects/{projectId}/archive
Authorization: Bearer {token}
```

### Task Endpoints

#### Create Task
```
POST /api/projects/{projectId}/tasks
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Design homepage",
  "description": "Create responsive homepage design",
  "dueDate": "2024-02-15",
  "priority": "high",
  "estimatedHours": 16
}
```

#### Get Tasks
```
GET /api/projects/{projectId}/tasks?status=in_progress&priority=high
Authorization: Bearer {token}

Filter options:
- status: pending, in_progress, in_review, completed, blocked
- priority: low, medium, high, urgent
- assignedTo: {userId}
```

#### Get Task Details
```
GET /api/projects/{projectId}/tasks/{taskId}
Authorization: Bearer {token}
```

#### Update Task
```
PUT /api/projects/{projectId}/tasks/{taskId}
Authorization: Bearer {token}
```

#### Update Task Status
```
PATCH /api/projects/{projectId}/tasks/{taskId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "in_progress"
}
```

#### Assign Task
```
POST /api/projects/{projectId}/tasks/{taskId}/assign
Authorization: Bearer {token}
Content-Type: application/json

{
  "userId": "507f1f77bcf86cd799439011",
  "isLead": true
}
```

#### Remove Assignment
```
DELETE /api/projects/{projectId}/tasks/{taskId}/assign/{userId}
Authorization: Bearer {token}
```

#### Add Comment
```
POST /api/projects/{projectId}/tasks/{taskId}/comments
Authorization: Bearer {token}
Content-Type: application/json

{
  "comment": "Almost done with this!"
}
```

#### Get Task Dependencies
```
GET /api/projects/{projectId}/tasks/{taskId}/dependencies
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "taskId": "...",
    "dependsOn": [ ... ],
    "blockedBy": [ ... ],
    "canStart": true
  }
}
```

### Workload Endpoints (Smart Features) 🧠

#### Get Workload Recommendations
```
GET /api/workload/{projectId}/recommendations
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "projectId": "...",
    "recommendations": [
      {
        "type": "overloaded",
        "user": "John Doe",
        "capacity": 95,
        "message": "John Doe is overloaded at 95%",
        "suggestion": "Consider reassigning tasks or requesting support"
      }
    ],
    "teamOverallCapacity": 72
  }
}
```

#### Get User Workload
```
GET /api/workload/{projectId}/user/{userId}
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "workload": {
      "totalAssignedTasks": 8,
      "completedTasks": 3,
      "inProgressTasks": 4,
      "capacityPercentage": 68
    },
    "tasks": [ ... ],
    "performanceScore": {
      "score": 82,
      "completionRate": 75,
      "efficiency": 89,
      "rating": "Excellent"
    }
  }
}
```

#### Redistribute Tasks
```
POST /api/workload/{projectId}/redistribute
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "redistributed": true,
    "tasksMoved": 3,
    "message": "3 tasks redistributed for better balance"
  }
}
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

Tokens are valid for 7 days (configurable in `.env`).

## 🧪 Testing

### Quick Testing with cURL

```bash
# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'

# Create Project (replace TOKEN)
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Project",
    "description": "Testing the API",
    "startDate": "2024-01-01",
    "endDate": "2024-03-01"
  }'
```

## 📊 Database Schema Overview

### User Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'admin' | 'member',
  avatar: String,
  department: String,
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date
}
```

### Project Collection
```javascript
{
  name: String,
  description: String,
  owner: ObjectId (ref: User),
  members: [{
    userId: ObjectId,
    role: 'admin' | 'member',
    joinedAt: Date
  }],
  status: 'active' | 'archived' | 'completed',
  startDate: Date,
  endDate: Date,
  priority: 'low' | 'medium' | 'high' | 'critical',
  taskCount: Number,
  completedTaskCount: Number,
  createdAt: Date
}
```

### Task Collection
```javascript
{
  title: String,
  description: String,
  project: ObjectId (ref: Project),
  createdBy: ObjectId (ref: User),
  assignedTo: [{
    userId: ObjectId,
    isLead: Boolean,
    assignedAt: Date
  }],
  status: 'pending' | 'in_progress' | 'in_review' | 'completed' | 'blocked',
  priority: 'low' | 'medium' | 'high' | 'urgent',
  dueDate: Date,
  startDate: Date,
  completedDate: Date,
  estimatedHours: Number,
  actualHours: Number,
  dependsOn: [ObjectId],
  blockedBy: [ObjectId],
  progressPercentage: Number (0-100),
  isOverdue: Boolean,
  subtasks: [{
    title: String,
    completed: Boolean,
    completedAt: Date
  }],
  comments: [{
    userId: ObjectId,
    text: String,
    createdAt: Date
  }],
  createdAt: Date
}
```

### Workload Collection
```javascript
{
  userId: ObjectId,
  project: ObjectId,
  totalAssignedTasks: Number,
  completedTasks: Number,
  inProgressTasks: Number,
  blockedTasks: Number,
  totalEstimatedHours: Number,
  capacityPercentage: Number (0-100),
  avgCompletionTime: Number,
  lastUpdated: Date
}
```

## 🎯 Key Features Summary

| Feature | Description | Backend Focus |
|---------|-------------|---|
| **Smart Assignment** | Auto-assign based on capacity | Service layer logic |
| **Workload Insights** | Real-time team capacity | Database aggregation |
| **Activity Tracking** | Audit trail for compliance | Activity service |
| **Task Dependencies** | Prevent blocking issues | Task validation |
| **Role-Based Access** | Admin/Member permissions | Middleware auth |
| **Performance Scores** | Team member efficiency | Workload calculations |

## 🔧 Troubleshooting

### MongoDB Connection Failed
```
❌ Error: connect ECONNREFUSED 127.0.0.1:27017

Solution: Ensure MongoDB is running
- Local: mongod
- Atlas: Check connection string in .env
```

### JWT Token Expired
```
❌ Error: TokenExpiredError

Solution: Login again to get a new token
```

### CORS Issues
```
❌ Error: Access to XMLHttpRequest blocked

Solution: Update FRONTEND_URL in .env to match your frontend origin
```

## 📈 Performance Notes

- Database indexes on frequently queried fields
- Workload calculations cached for 30 minutes
- Activity logs archived after 90 days (optional)
- Task queries optimized with populate

## Deployment

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

Quick deployment:
- Backend: Heroku, Railway, Render, or AWS
- Frontend: Vercel, Netlify, or GitHub Pages
- Database: MongoDB Atlas

## License

MIT - Feel free to use this project for learning and commercial purposes.

## Contributing

Contributions are welcome! Please create a pull request with your improvements.

---

**Ready for production deployment**
