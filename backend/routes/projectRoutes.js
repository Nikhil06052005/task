const express = require('express');
const projectController = require('../controllers/projectController');
const { authenticate, checkProjectAccess } = require('../middleware/auth');
const { validateProject, validateAddMember } = require('../middleware/validation');

const router = express.Router();

// All project routes require authentication
router.use(authenticate);

// Project CRUD
router.post('/', validateProject, projectController.createProject);
router.get('/', projectController.getUserProjects);
router.get('/:projectId', projectController.getProject);
router.put('/:projectId', checkProjectAccess, validateProject, projectController.updateProject);

// Project members
router.post('/:projectId/members', checkProjectAccess, validateAddMember, projectController.addMember);
router.delete('/:projectId/members/:memberId', checkProjectAccess, projectController.removeMember);

// Project statistics & insights
router.get('/:projectId/stats', checkProjectAccess, projectController.getProjectStats);
router.get('/:projectId/activity', checkProjectAccess, projectController.getProjectActivity);

// Archive project
router.post('/:projectId/archive', checkProjectAccess, projectController.archiveProject);

module.exports = router;
