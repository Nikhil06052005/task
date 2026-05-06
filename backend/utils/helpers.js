// Check if date is overdue
exports.isOverdue = (dueDate) => {
  return new Date(dueDate) < new Date();
};

// Calculate days until deadline
exports.daysUntilDeadline = (dueDate) => {
  const now = new Date();
  const due = new Date(dueDate);
  const diffTime = due - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

// Calculate completion percentage
exports.calculateCompletion = (completedCount, totalCount) => {
  if (totalCount === 0) return 0;
  return Math.round((completedCount / totalCount) * 100);
};

// Priority level to number
exports.priorityToNumber = (priority) => {
  const levels = {
    low: 1,
    medium: 2,
    high: 3,
    urgent: 4,
    critical: 5,
  };
  return levels[priority] || 0;
};

// Sort by priority
exports.sortByPriority = (tasks) => {
  return tasks.sort((a, b) => {
    return this.priorityToNumber(b.priority) - this.priorityToNumber(a.priority);
  });
};

// Get time estimate for task
exports.getTimeEstimate = (estimatedHours) => {
  if (estimatedHours <= 1) return '< 1 hour';
  if (estimatedHours <= 4) return 'Half day';
  if (estimatedHours <= 8) return '1 day';
  if (estimatedHours <= 40) return Math.round(estimatedHours / 8) + ' days';
  return Math.round(estimatedHours / 40) + ' weeks';
};

// Generate unique ID
exports.generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Format date for display
exports.formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// Check if task is blocked
exports.isTaskBlocked = (task) => {
  return task.blockedBy && task.blockedBy.length > 0;
};

// Check task can start
exports.canTaskStart = (task) => {
  return !(task.dependsOn && task.dependsOn.some((dep) => dep.status !== 'completed'));
};
