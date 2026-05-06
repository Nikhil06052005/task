const Workload = require('../models/Workload');
const Task = require('../models/Task');
const User = require('../models/User');

class WorkloadService {
  // Calculate and update team workload
  static async updateTeamWorkload(projectId) {
    const tasks = await Task.find({ project: projectId });
    const workloads = await Workload.find({ project: projectId });

    for (const workload of workloads) {
      const userTasks = tasks.filter((t) =>
        t.assignedTo.some((a) => a.userId.toString() === workload.userId.toString())
      );

      const activeTasks = userTasks.filter((t) => t.status !== 'completed');
      const totalHours = activeTasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);

      workload.totalAssignedTasks = userTasks.length;
      workload.completedTasks = userTasks.filter((t) => t.status === 'completed').length;
      workload.inProgressTasks = userTasks.filter((t) => t.status === 'in_progress').length;
      workload.blockedTasks = userTasks.filter((t) => t.status === 'blocked').length;
      workload.totalEstimatedHours = totalHours;
      workload.capacityPercentage = Math.min(Math.round((totalHours / 40) * 100), 100);
      workload.lastUpdated = new Date();

      await workload.save();
    }

    return workloads;
  }

  // Get workload recommendations
  static async getWorkloadRecommendations(projectId) {
    const workloads = await Workload.find({ project: projectId })
      .populate('userId', 'name email')
      .sort({ capacityPercentage: -1 });

    const recommendations = [];

    for (const workload of workloads) {
      if (workload.capacityPercentage > 90) {
        recommendations.push({
          type: 'overloaded',
          user: workload.userId.name,
          userId: workload.userId._id,
          capacity: workload.capacityPercentage,
          message: `${workload.userId.name} is overloaded at ${workload.capacityPercentage}%`,
          suggestion: 'Consider reassigning tasks or requesting support',
        });
      } else if (workload.capacityPercentage < 30 && workload.totalAssignedTasks > 0) {
        recommendations.push({
          type: 'underutilized',
          user: workload.userId.name,
          userId: workload.userId._id,
          capacity: workload.capacityPercentage,
          message: `${workload.userId.name} has capacity available`,
          suggestion: 'Could take on more tasks',
        });
      }
    }

    return {
      projectId,
      recommendations,
      teamOverallCapacity: Math.round(
        workloads.reduce((sum, w) => sum + w.capacityPercentage, 0) / workloads.length
      ),
    };
  }

  // Get user workload details
  static async getUserWorkload(userId, projectId) {
    const workload = await Workload.findOne({ userId, project: projectId }).populate(
      'userId',
      'name email avatar'
    );

    if (!workload) {
      const error = new Error('Workload not found');
      error.statusCode = 404;
      throw error;
    }

    const tasks = await Task.find({
      project: projectId,
      'assignedTo.userId': userId,
    }).select('title status priority dueDate estimatedHours');

    return {
      workload,
      tasks,
      performanceScore: this.calculatePerformanceScore(workload),
    };
  }

  // Calculate performance score
  static calculatePerformanceScore(workload) {
    const completionRate = workload.totalAssignedTasks > 0
      ? (workload.completedTasks / workload.totalAssignedTasks) * 100
      : 0;

    const efficiency = Math.max(0, 100 - Math.abs(workload.capacityPercentage - 70));
    const score = Math.round((completionRate * 0.5 + efficiency * 0.5));

    return {
      score,
      completionRate: Math.round(completionRate),
      efficiency: Math.round(efficiency),
      rating: score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Improvement',
    };
  }

  // Smart task redistribution
  static async redistributeTasks(projectId) {
    const workloads = await Workload.find({ project: projectId }).sort({ capacityPercentage: -1 });

    const overloaded = workloads.filter((w) => w.capacityPercentage > 90);
    const underutilized = workloads.filter((w) => w.capacityPercentage < 50);

    if (overloaded.length === 0 || underutilized.length === 0) {
      return {
        redistributed: false,
        message: 'Workload is already balanced',
      };
    }

    // Find low-priority tasks from overloaded users
    const tasksToMove = [];
    for (const overloadedUser of overloaded) {
      const tasks = await Task.find({
        project: projectId,
        'assignedTo.userId': overloadedUser.userId,
        status: { $ne: 'completed' },
        priority: 'low',
      })
        .sort({ dueDate: 1 })
        .limit(2);

      tasksToMove.push(...tasks);
    }

    // Reassign to underutilized users
    for (let i = 0; i < tasksToMove.length; i++) {
      const task = tasksToMove[i];
      const targetUser = underutilized[i % underutilized.length];

      // Remove from overloaded user
      task.assignedTo = task.assignedTo.filter(
        (a) => a.userId.toString() !== task.assignedTo[0].userId.toString()
      );

      // Assign to underutilized user
      task.assignedTo.push({ userId: targetUser.userId });
      await task.save();
    }

    // Update workloads
    await this.updateTeamWorkload(projectId);

    return {
      redistributed: true,
      tasksMoved: tasksToMove.length,
      message: `${tasksToMove.length} tasks redistributed for better balance`,
    };
  }
}

module.exports = WorkloadService;
