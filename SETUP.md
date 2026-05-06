# Setup Guide

## Installation and Running

### Step 1: Clone and Navigate
```bash
# Navigate to project
cd Team_Task_Manager
```

### Step 2: Backend Setup

#### 2.1 Install Dependencies
```bash
cd backend
npm install
```

#### 2.2 Configure Environment
```bash
# Copy example env
cp ../.env.example .env

# Edit .env file with your settings
# Important: Update MONGODB_URI and JWT_SECRET
```

**Edit backend/.env:**
```env
MONGODB_URI=mongodb://localhost:27017/task_manager
JWT_SECRET=your_secret_key_at_least_32_characters
JWT_EXPIRY=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

#### 2.3 Verify MongoDB Connection
```bash
# Test MongoDB
# Make sure MongoDB is running!
# Windows: mongod (in another terminal)
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

#### 2.4 Start Backend Server
```bash
npm run dev
```

Expected output:
```
MongoDB connected: localhost:27017
Server running on http://localhost:5000
API Docs: http://localhost:5000/api
```

**Backend is ready!**

### Step 3: Frontend Setup (New Terminal)

#### 3.1 Navigate to Frontend
```bash
cd frontend
npm install
```

#### 3.2 Start Frontend Dev Server
```bash
npm start
```

Expected output:
```
Compiled successfully!

You can now view team-task-manager-frontend in the browser.

Local:            http://localhost:3000
```

**Frontend is ready!**

## Getting Started in Application

### 1. Create Account
- Go to http://localhost:3000
- Click "Sign up"
- Enter name, email, password
- You'll be logged in automatically

### 2. Create a Project
- Click "+ New Project"
- Fill in project details:
  - Name: "My First Project"
  - Description: Optional
  - Start Date: Today
  - End Date: Next month
- Click "Create Project"

### 3. Add Team Members
- Go to project details
- Click "Add Member"
- Search for user by email
- Assign as "admin" or "member"

### 4. Create Tasks
- In project, click "Add Task"
- Title: "Design Homepage"
- Due Date: Pick a date
- Priority: High
- Assign to team members

### 5. Track Progress
- Update task status: Pending → In Progress → Completed
- View dashboard statistics
- Check team workload recommendations

## Testing API Endpoints

### Using Postman or cURL

#### 1. Signup
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "Test User" },
    "token": "eyJhbGc..."
  }
}
```

#### 2. Copy Token and Login with It
```bash
export TOKEN="YOUR_TOKEN_HERE"

# Get profile
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer $TOKEN"
```

#### 3. Create Project
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "API Test Project",
    "description": "Testing with cURL",
    "startDate": "2024-01-01",
    "endDate": "2024-03-01",
    "priority": "high"
  }'
```

#### 4. Create Task
```bash
# Replace PROJECT_ID from previous response
curl -X POST http://localhost:5000/api/projects/PROJECT_ID/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build API",
    "description": "Complete backend API",
    "dueDate": "2024-02-01",
    "priority": "high",
    "estimatedHours": 20
  }'
```

## 📊 Dashboard Walkthrough

### Main Views
1. **Projects List**
   - All your projects
   - Quick stats (members, tasks)
   - Links to project details

2. **Project Detail**
   - Tasks overview
   - Team members
   - Statistics (completion %, overdue, etc.)
   - Activity timeline

3. **Task Management**
   - Create/edit tasks
   - Assign to team members
   - Track progress
   - Add comments

4. **Workload Dashboard**
   - Team capacity overview
   - Member utilization
   - Performance scores
   - Redistribution recommendations

## 🆘 Troubleshooting

### Issue: Backend not starting
```
❌ Error: MongooseError: Cannot connect to MongoDB

Fix:
1. Start MongoDB: mongod
2. Check MONGODB_URI in .env
3. Verify MongoDB is running on port 27017
```

### Issue: Frontend shows blank page
```
❌ Error: Cannot GET /

Fix:
1. Check if frontend server is running
2. Visit http://localhost:3000
3. Check browser console for errors (F12)
```

### Issue: Login fails
```
❌ Error: Invalid credentials

Fix:
1. Check email format
2. Ensure password is correct
3. Try signing up with new account
```

### Issue: Cannot create project
```
❌ Error: CORS error or 401 Unauthorized

Fix:
1. Ensure backend is running on port 5000
2. Check token is valid
3. Verify FRONTEND_URL in backend .env
```

### Issue: Database already has data
```
To reset MongoDB (WARNING: deletes all data):

mongosh
> db.users.deleteMany({})
> db.projects.deleteMany({})
> db.tasks.deleteMany({})
> exit
```

## 🚀 What's Next?

### Immediate Tasks
- [ ] Test signup/login flow
- [ ] Create sample projects
- [ ] Add team members
- [ ] Create and assign tasks
- [ ] Check workload recommendations

### Backend Enhancements
- [ ] Add email notifications
- [ ] Implement real-time updates (WebSockets)
- [ ] Add file upload for attachments
- [ ] Implement advanced filtering
- [ ] Add search functionality

### Frontend Enhancements
- [ ] Task detail page with full editing
- [ ] Drag-and-drop kanban board
- [ ] Calendar view
- [ ] Team member profiles
- [ ] Notifications panel

### Production Ready
- [ ] Set up CI/CD pipeline
- [ ] Add comprehensive error handling
- [ ] Implement rate limiting
- [ ] Add comprehensive logging
- [ ] Deploy to cloud platform

## 📞 Need Help?

1. Check API documentation in README.md
2. Review SMART_ASSIGNMENT.md for workload logic
3. Check ENVIRONMENT_SETUP.md for config issues
4. Look at controller/service files for implementation details

---

**Happy building! 🎉**
