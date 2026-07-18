const { createAdminAuth } = require('./shared');
const { loadAdminDashboardStats } = require('./dashboard-stats');
const { loadAdminDashboardActivity } = require('./dashboard-activity');
const { loadAdminDashboardQueues } = require('./dashboard-queues');
const registerAdminDashboardApiRoutes = require('./dashboard-api');

function registerAdminDashboardRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const sweepExpiredPostReviews = typeof helpers.sweepExpiredPostReviews === 'function'
    ? helpers.sweepExpiredPostReviews
    : async () => {};

  app.get('/admin', isAdmin, async (req, res) => {
    try {
      await sweepExpiredPostReviews(pool);

      const [stats, activity, queues] = await Promise.all([
        loadAdminDashboardStats(pool),
        loadAdminDashboardActivity(pool),
        loadAdminDashboardQueues(pool)
      ]);

      res.render('admin/dashboard', {
        title: '仪表盘',
        stats,
        recentPosts: activity.recentPosts,
        recentUsers: activity.recentUsers,
        pendingPosts: queues.pendingPosts,
        recentReports: queues.recentReports,
        recentViolations: queues.recentViolations,
        forbiddenWords: queues.forbiddenWords,
        forbiddenWordsText: queues.forbiddenWords.map(item => item.word).join(' ')
      });
    } catch (err) {
      console.error('获取仪表盘失败:', err.message);
      res.status(500).render('error', { message: '获取仪表盘失败' });
    }
  });

  app.get('/admin/dashboard', isAdmin, (req, res) => {
    res.redirect('/admin');
  });

  registerAdminDashboardApiRoutes(app, pool, helpers);
}

module.exports = registerAdminDashboardRoutes;
