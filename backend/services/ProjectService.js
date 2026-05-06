const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const Activity = require('../models/Activity');
const Workload = require('../models/Workload');

class ProjectService {
  // Create new project
  static async createProject(projectData, userId) {
    const { name, description, startDate, endDate, priority, visibility } = projectData;

    if (new Date(endDate) <= new Date(startDate)) {
      const error = new Error('End date must be after start date');
      error.statusCode = 400;
      throw error;
    }

    const project = new Project({
      name,
      description,
      owner: userId,
      startDate,
      endDate,
      priority: priority || 'medium',
      visibility: visibility || 'private',
      members: [
        {
          userId,
          role: 'admin',
        },
      ],
    });

    await project.save();

    // Create workload entry for owner
    await Workload.create({
      userId,
      project: project._id,
      capacityPercentage: 0,
    });

    // Log activity
    await Activity.create({
      type: 'project_created',
      entity: 'project',
      entityId: project._id,
      project: project._id,
      performedBy: userId,
      description: `Project "${name}" created`,
    });

    return project;
  }

  // Get all projects for user
  static async getUserProjects(userId) {
    const projects = await Project.find({
      $or: [
        { owner: userId },
        { 'members.userId': userId },
      ],
    })
      .populate('owner', 'name email avatar')
      .populate('members.userId', 'name email avatar')
      .sort({ createdAt: -1 });

    return projects;
  }

  // Get single project
  static async getProject(projectId) {
    const project = await Project.findById(projectId)
      .populate('owner', 'name email avatar')
      .populate('members.userId', 'name email avatar');

    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    return project;
  }

  // Update project
  static async updateProject(projectId, updateData, userId) {
    const project = await Project.findById(projectId);

    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    // Only owner or admin can update
    const userRole = project.members.find((m) => m.userId.toString() === userId)?.role;
    if (project.owner.toString() !== userId && userRole !== 'admin') {
      const error = new Error('Not authorized to update this project');
      error.statusCode = 403;
      throw error;
    }

    const oldData = {
      name: project.name,
      status: project.status,
      priority: project.priority,
    };

    Object.assign(project, updateData);
    await project.save();

    // Log activity
    await Activity.create({
      type: 'project_updated',
      entity: 'project',
      entityId: projectId,
      project: projectId,
      performedBy: userId,
      description: `Project "${project.name}" updated`,
    });

    return project;
  }

  // Add member to project
  static async addMember(projectId, memberId, role = 'member', addedBy) {
    const project = await Project.findById(projectId);

    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    // Check if user exists
    const user = await User.findById(memberId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Check if already member
    const isMember = project.members.some((m) => m.userId.toString() === memberId);
    if (isMember) {
      return project;
    }

    project.members.push({
      userId: memberId,
      role,
    });

    await project.save();

    // Create workload entry
    await Workload.create({
      userId: memberId,
      project: projectId,
      capacityPercentage: 0,
    });

    // Log activity
    await Activity.create({
      type: 'member_added',
      entity: 'member',
      entityId: memberId,
      project: projectId,
      performedBy: addedBy,
      description: `${user.name} added to project`,
    });

    return project;
  }

  // Remove member from project
  static async removeMember(projectId, memberId, removedBy) {
    const project = await Project.findById(projectId);

    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    project.members = project.members.filter((m) => m.userId.toString() !== memberId);
    await project.save();

    // Remove all task assignments for this user
    await Task.updateMany(
      { project: projectId, 'assignedTo.userId': memberId },
      {
        $pull: { assignedTo: { userId: memberId } },
      }
    );

    // Delete workload
    await Workload.deleteOne({
      userId: memberId,
      project: projectId,
    });

    // Log activity
    await Activity.create({
      type: 'member_removed',
      entity: 'member',
      entityId: memberId,
      project: projectId,
      performedBy: removedBy,
      description: `Member removed from project`,
    });

    return project;
  }

  // Get project statistics
  static async getProjectStats(projectId) {
    const project = await Project.findById(projectId);
    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    const tasks = await Task.find({ project: projectId });
    const completedTasks = tasks.filter((t) => t.status === 'completed');
    const overdueTasks = tasks.filter((t) => t.dueDate < new Date() && t.status !== 'completed');
    const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
    const blockedTasks = tasks.filter((t) => t.status === 'blocked');

    const workloads = await Workload.find({ project: projectId });
    const avgCapacity = workloads.length > 0
      ? Math.round(workloads.reduce((sum, w) => sum + w.capacityPercentage, 0) / workloads.length)
      : 0;

    return {
      projectId,
      projectName: project.name,
      status: project.status,
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      completionPercentage: tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0,
      overdueTasks: overdueTasks.length,
      inProgressTasks: inProgressTasks.length,
      blockedTasks: blockedTasks.length,
      teamMembers: project.members.length,
      avgTeamCapacity: avgCapacity,
      daysRemaining: Math.ceil((new Date(project.endDate) - new Date()) / (1000 * 60 * 60 * 24)),
    };
  }

  // Get project activity timeline
  static async getProjectActivity(projectId, limit = 20) {
    const activities = await Activity.find({ project: projectId })
      .populate('performedBy', 'name email avatar')
      .sort({ timestamp: -1 })
      .limit(limit);

    return activities;
  }

  // Archive project
  static async archiveProject(projectId, userId) {
    const project = await Project.findById(projectId);

    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    if (project.owner.toString() !== userId) {
      const error = new Error('Only project owner can archive');
      error.statusCode = 403;
      throw error;
    }

    project.status = 'archived';
    await project.save();

    return project;
  }
}

module.exports = ProjectService;
