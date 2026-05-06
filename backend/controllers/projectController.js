const ProjectService = require('../services/ProjectService');

exports.createProject = async (req, res, next) => {
  try {
    const project = await ProjectService.createProject(req.body, req.user._id);
    res.status(201).json({
      success: true,
      data: project,
      message: 'Project created successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserProjects = async (req, res, next) => {
  try {
    const projects = await ProjectService.getUserProjects(req.user._id);
    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

exports.getProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const project = await ProjectService.getProject(projectId);
    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const project = await ProjectService.updateProject(projectId, req.body, req.user._id);
    res.status(200).json({
      success: true,
      data: project,
      message: 'Project updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.addMember = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { userId, role } = req.body;
    const project = await ProjectService.addMember(projectId, userId, role, req.user._id);
    res.status(200).json({
      success: true,
      data: project,
      message: 'Member added to project',
    });
  } catch (error) {
    next(error);
  }
};

exports.removeMember = async (req, res, next) => {
  try {
    const { projectId, memberId } = req.params;
    const project = await ProjectService.removeMember(projectId, memberId, req.user._id);
    res.status(200).json({
      success: true,
      data: project,
      message: 'Member removed from project',
    });
  } catch (error) {
    next(error);
  }
};

exports.getProjectStats = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const stats = await ProjectService.getProjectStats(projectId);
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

exports.getProjectActivity = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const limit = req.query.limit || 20;
    const activities = await ProjectService.getProjectActivity(projectId, limit);
    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};

exports.archiveProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const project = await ProjectService.archiveProject(projectId, req.user._id);
    res.status(200).json({
      success: true,
      data: project,
      message: 'Project archived successfully',
    });
  } catch (error) {
    next(error);
  }
};
