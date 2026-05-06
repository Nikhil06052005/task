const express = require('express');
const workloadController = require('../controllers/workloadController');
const { authenticate, checkProjectAccess } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

// All workload routes require authentication
router.use(authenticate);

// Workload management
router.post('/:projectId/update', workloadController.updateTeamWorkload);
router.get('/:projectId/recommendations', workloadController.getWorkloadRecommendations);
router.get('/:projectId/user/:userId', workloadController.getUserWorkload);

// Smart redistribution
router.post('/:projectId/redistribute', workloadController.redistributeTasks);

module.exports = router;
