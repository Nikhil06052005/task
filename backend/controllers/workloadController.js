const WorkloadService = require('../services/WorkloadService');

exports.updateTeamWorkload = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const workloads = await WorkloadService.updateTeamWorkload(projectId);
    res.status(200).json({
      success: true,
      data: workloads,
      message: 'Team workload updated',
    });
  } catch (error) {
    next(error);
  }
};

exports.getWorkloadRecommendations = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const recommendations = await WorkloadService.getWorkloadRecommendations(projectId);
    res.status(200).json({
      success: true,
      data: recommendations,
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserWorkload = async (req, res, next) => {
  try {
    const { projectId, userId } = req.params;
    const workload = await WorkloadService.getUserWorkload(userId, projectId);
    res.status(200).json({
      success: true,
      data: workload,
    });
  } catch (error) {
    next(error);
  }
};

exports.redistributeTasks = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const result = await WorkloadService.redistributeTasks(projectId);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
