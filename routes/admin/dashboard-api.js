const { createAdminAuth } = require('./shared');
const { loadAdminDashboardStats } = require('./dashboard-stats');
const { loadAdminDashboardActivity } = require('./dashboard-activity');
const { loadAdminDashboardQueues } = require('./dashboard-queues');

function registerAdminDashboardApiRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const sweepExpiredPostReviews = typeof helpers.sweepExpiredPostReviews === 'function'
    ? helpers.sweepExpiredPostReviews
    : async () => {};

  app.get('/api/admin/dashboard', isAdmin, async (req, res) => {
    try {
      await sweepExpiredPostReviews(pool);
      const [stats, activity, queues] = await Promise.all([
        loadAdminDashboardStats(pool),
        loadAdminDashboardActivity(pool),
        loadAdminDashboardQueues(pool)
      ]);
      res.json({
        success: true,
        dashboard: stats,
        activity,
        queues,
        forbiddenWordsText: (queues.forbiddenWords || []).map((item) => item.word).join(' ')
      });
    } catch (err) {
      console.error('获取仪表盘 API 失败:', err.message);
      res.status(500).json({ success: false, message: '获取仪表盘失败' });
    }
  });
}

module.exports = registerAdminDashboardApiRoutes;
