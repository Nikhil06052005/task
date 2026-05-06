const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        'task_created',
        'task_updated',
        'task_assigned',
        'task_completed',
        'task_status_changed',
        'task_commented',
        'project_created',
        'project_updated',
        'member_added',
        'member_removed',
        'task_priority_changed',
      ],
      required: true,
    },
    entity: {
      type: String,
      enum: ['task', 'project', 'member'],
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    changes: {
      before: mongoose.Schema.Types.Mixed,
      after: mongoose.Schema.Types.Mixed,
    },
    description: String,
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

// Index for activity timeline
activitySchema.index({ project: 1, timestamp: -1 });
activitySchema.index({ entityId: 1, timestamp: -1 });

module.exports = mongoose.model('Activity', activitySchema);
