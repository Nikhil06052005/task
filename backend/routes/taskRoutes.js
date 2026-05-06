const express = require('express');
const taskController = require('../controllers/taskController');
const { authenticate, checkProjectAccess } = require('../middleware/auth');
const { validateTask, validateTaskStatus } = require('../middleware/validation');

const router = express.Router({ mergeParams: true });

// All task routes require authentication
router.use(authenticate);

// Task CRUD
router.post('/', validateTask, taskController.createTask);
router.get('/', taskController.getTasks);
router.get('/:taskId', taskController.getTask);
router.put('/:taskId', validateTask, taskController.updateTask);

// Task status management
router.patch('/:taskId/status', validateTaskStatus, taskController.updateTaskStatus);

// Task assignment
router.post('/:taskId/assign', taskController.assignTask);
router.delete('/:taskId/assign/:userId', taskController.unassignTask);

// Task interactions
router.post('/:taskId/comments', taskController.addComment);
router.get('/:taskId/dependencies', taskController.getTaskDependencies);

// Smart assignment
router.post('/smart-assign', taskController.smartAssign);

module.exports = router;
