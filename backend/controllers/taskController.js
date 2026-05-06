const TaskService = require('../services/TaskService');

exports.createTask = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const task = await TaskService.createTask(projectId, req.body, req.user._id);
    res.status(201).json({
      success: true,
      data: task,
      message: 'Task created successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.getTasks = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const tasks = await TaskService.getTasks(projectId, req.query);
    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

exports.getTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const task = await TaskService.getTask(taskId);
    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const task = await TaskService.updateTask(taskId, req.body, req.user._id);
    res.status(200).json({
      success: true,
      data: task,
      message: 'Task updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;
    const task = await TaskService.updateTaskStatus(taskId, status, req.user._id);
    res.status(200).json({
      success: true,
      data: task,
      message: 'Task status updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.assignTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { userId, isLead } = req.body;
    const task = await TaskService.assignTask(taskId, userId, isLead);
    res.status(200).json({
      success: true,
      data: task,
      message: 'Task assigned successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.unassignTask = async (req, res, next) => {
  try {
    const { taskId, userId } = req.params;
    const task = await TaskService.unassignTask(taskId, userId);
    res.status(200).json({
      success: true,
      data: task,
      message: 'Assignment removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.addComment = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { comment } = req.body;
    const task = await TaskService.addComment(taskId, comment, req.user._id);
    res.status(201).json({
      success: true,
      data: task,
      message: 'Comment added successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.getTaskDependencies = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const dependencies = await TaskService.getTaskDependencies(taskId);
    res.status(200).json({
      success: true,
      data: dependencies,
    });
  } catch (error) {
    next(error);
  }
};

exports.smartAssign = async (req, res, next) => {
  try {
    const { projectId, taskId } = req.params;
    const result = await TaskService.smartAssign(projectId, taskId);
    res.status(200).json({
      success: true,
      data: result,
      message: 'Task smart-assigned successfully',
    });
  } catch (error) {
    next(error);
  }
};
