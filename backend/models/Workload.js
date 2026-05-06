const mongoose = require('mongoose');

const workloadSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    totalAssignedTasks: {
      type: Number,
      default: 0,
    },
    completedTasks: {
      type: Number,
      default: 0,
    },
    inProgressTasks: {
      type: Number,
      default: 0,
    },
    blockedTasks: {
      type: Number,
      default: 0,
    },
    totalEstimatedHours: {
      type: Number,
      default: 0,
    },
    capacityPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    avgCompletionTime: {
      type: Number,
      default: 0,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

workloadSchema.index({ project: 1, capacityPercentage: 1 });

module.exports = mongoose.model('Workload', workloadSchema);
