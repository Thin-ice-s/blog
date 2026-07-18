const { loadAdminDashboardPendingPosts } = require('./dashboard-queues-pending');
const { loadAdminDashboardRecentReports } = require('./dashboard-queues-reports');
const { loadAdminDashboardRecentViolations } = require('./dashboard-queues-violations');
const { loadAdminDashboardForbiddenWords } = require('./dashboard-queues-forbidden');

async function loadAdminDashboardQueues(pool) {
  const [pendingPosts, recentReports, recentViolations, forbiddenWords] = await Promise.all([
    loadAdminDashboardPendingPosts(pool),
    loadAdminDashboardRecentReports(pool),
    loadAdminDashboardRecentViolations(pool),
    loadAdminDashboardForbiddenWords(pool)
  ]);

  return {
    pendingPosts,
    recentReports,
    recentViolations,
    forbiddenWords
  };
}

module.exports = {
  loadAdminDashboardQueues
};
