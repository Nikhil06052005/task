const Task = require('../models/Task');
const Project = require('../models/Project');
const Activity = require('../models/Activity');
const Workload = require('../models/Workload');

class TaskService {
  // Create task with smart assignment
  static async createTask(projectId, taskData, userId) {
    const { title, description, dueDate, priority, estimatedHours, assignedTo } = taskData;

    // Validate project exists
    const project = await Project.findById(projectId);
    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    const task = new Task({
      title,
      description,
      project: projectId,
      createdBy: userId,
      dueDate,
      priority: priority || 'medium',
      estimatedHours: estimatedHours || 0,
      assignedTo: assignedTo || [],
    });

    await task.save();
    await task.populate('createdBy assignedTo.userId');

    // Update project task count
    project.taskCount += 1;
    await project.save();

    // Log activity
    await Activity.create({
      type: 'task_created',
      entity: 'task',
      entityId: task._id,
      project: projectId,
      performedBy: userId,
      description: `Task "${title}" created`,
    });

    // Update workload if assigned
    if (assignedTo && assignedTo.length > 0) {
      for (const assignment of assignedTo) {
        await this.updateUserWorkload(assignment.userId, projectId);
      }
    }

    return task;
  }

  // Get tasks with filters
  static async getTasks(projectId, filters = {}) {
    const query = { project: projectId };

    if (filters.status) query.status = filters.status;
    if (filters.priority) query.priority = filters.priority;
    if (filters.assignedTo) {
      query['assignedTo.userId'] = filters.assignedTo;
    }

    let tasks = Task.find(query)
      .populate('createdBy', 'name email')
      .populate('assignedTo.userId', 'name email avatar')
      .populate('dependsOn', 'title status')
      .sort({ priority: -1, dueDate: 1 });

    // Check for overdue
    tasks = await tasks.exec();
    tasks = tasks.map((task) => {
      if (task.dueDate < new Date() && task.status !== 'completed') {
        task.isOverdue = true;
      }
      return task;
    });

    return tasks;
  }

  // Get single task
  static async getTask(taskId) {
    const task = await Task.findById(taskId)
      .populate('createdBy', 'name email')
      .populate('assignedTo.userId', 'name email avatar')
      .populate('dependsOn', 'title status priority')
      .populate('blockedBy', 'title status');

    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    return task;
  }

  // Update task
  static async updateTask(taskId, updateData, userId) {
    const task = await Task.findById(taskId);
    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    const oldData = {
      title: task.title,
      status: task.status,
      priority: task.priority,
    };

    // Update fields
    Object.assign(task, updateData);
    await task.save();

    // Log activity
    const changes = {};
    Object.keys(updateData).forEach((key) => {
      if (oldData[key] && oldData[key] !== updateData[key]) {
        changes[key] = {
          before: oldData[key],
          after: updateData[key],
        };
      }
    });

    await Activity.create({
      type: 'task_updated',
      entity: 'task',
      entityId: taskId,
      project: task.project,
      performedBy: userId,
      changes,
      description: `Task "${task.title}" updated`,
    });

    return task;
  }

  // Update task status
  static async updateTaskStatus(taskId, newStatus, userId) {
    const task = await Task.findById(taskId);
    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    const oldStatus = task.status;
    task.status = newStatus;

    if (newStatus === 'completed') {
      task.completedDate = new Date();
      task.progressPercentage = 100;

      // Update project completed count
      const project = await Project.findById(task.project);
      if (project) {
        project.completedTaskCount += 1;
        await project.save();
      }
    } else if (newStatus === 'in_progress') {
      task.startDate = task.startDate || new Date();
    }

    await task.save();

    // Log activity
    await Activity.create({
      type: 'task_status_changed',
      entity: 'task',
      entityId: taskId,
      project: task.project,
      performedBy: userId,
      changes: {
        status: {
          before: oldStatus,
          after: newStatus,
        },
      },
      description: `Task "${task.title}" status changed to ${newStatus}`,
    });

    return task;
  }

  // Assign task to user
  static async assignTask(taskId, userId, isLead = false) {
    const task = await Task.findById(taskId);
    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    // Check if already assigned
    const alreadyAssigned = task.assignedTo.some((a) => a.userId.toString() === userId);
    if (alreadyAssigned) {
      return task;
    }

    task.assignedTo.push({
      userId,
      isLead,
    });

    await task.save();

    // Update workload
    await this.updateUserWorkload(userId, task.project);

    return task;
  }

  // Remove assignment
  static async unassignTask(taskId, userId) {
    const task = await Task.findById(taskId);
    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    task.assignedTo = task.assignedTo.filter((a) => a.userId.toString() !== userId);
    await task.save();

    // Update workload
    await this.updateUserWorkload(userId, task.project);

    return task;
  }

  // Add comment to task
  static async addComment(taskId, comment, userId) {
    const task = await Task.findById(taskId);
    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    task.comments.push({
      userId,
      text: comment,
      createdAt: new Date(),
    });

    await task.save();
    return task;
  }

  // Get task dependencies and blocking info
  static async getTaskDependencies(taskId) {
    const task = await Task.findById(taskId).populate('dependsOn blockedBy');

    return {
      taskId,
      dependsOn: task.dependsOn,
      blockedBy: task.blockedBy,
      canStart: task.dependsOn.every((t) => t.status === 'completed'),
    };
  }

  // Smart task assignment based on workload
  static async smartAssign(projectId, taskId) {
    const task = await Task.findById(taskId);
    const workloads = await Workload.find({
      project: projectId,
      capacityPercentage: { $lt: 80 },
    }).sort({ capacityPercentage: 1 });

    if (workloads.length === 0) {
      const error = new Error('No available team members');
      error.statusCode = 400;
      throw error;
    }

    const bestMember = workloads[0];
    task.assignedTo.push({ userId: bestMember.userId });
    await task.save();

    return {
      taskId,
      assignedTo: bestMember.userId,
      capacityBefore: bestMember.capacityPercentage,
    };
  }

  // Update workload for user
  static async updateUserWorkload(userId, projectId) {
    const tasks = await Task.find({
      project: projectId,
      'assignedTo.userId': userId,
    });

    const workload = await Workload.findOne({
      userId,
      project: projectId,
    });

    if (!workload) {
      return;
    }

    workload.totalAssignedTasks = tasks.length;
    workload.completedTasks = tasks.filter((t) => t.status === 'completed').length;
    workload.inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
    workload.blockedTasks = tasks.filter((t) => t.status === 'blocked').length;

    const totalHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
    workload.totalEstimatedHours = totalHours;
    workload.capacityPercentage = Math.min(Math.round((totalHours / 40) * 100), 100); // 40 hour work week

    workload.lastUpdated = new Date();
    await workload.save();

    return workload;
  }
}

module.exports = TaskService;
