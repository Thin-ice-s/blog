const { loadAdminDashboardStats } = require('./dashboard-stats');
const { loadAdminDashboardActivity } = require('./dashboard-activity');
const { loadAdminDashboardQueues } = require('./dashboard-queues');

// [tech-debt] 当前实现一次性加载所有后台模块的数据并注入到前端。
// 这在小规模下可用，但数据量增长后会导致请求缓慢和大量未使用数据传输。
// 重构方案：已开始将 React 页面改为独立 fetch API，按需加载数据。
// 每个数据块对应的独立 API 端点已在 routes/admin/*.js 中存在，可渐进迁移。

async function registerAdminReactPage(app, pool, helpers) {
  const { createAdminAuth } = require('./shared');
  const isAdmin = createAdminAuth(helpers);
  const loadSettings = typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({});

  app.get('/admin/app', isAdmin, async (req, res) => {
    try {
      const [stats, activity, queues] = await Promise.all([
        loadAdminDashboardStats(pool),
        loadAdminDashboardActivity(pool),
        loadAdminDashboardQueues(pool)
      ]);

      // Load users data
      const [users] = await pool.query('SELECT id, username, nickname, email, role, status, is_vip, created_at FROM users ORDER BY created_at DESC LIMIT 100');
      const safeUsers = users.map(function(u) { return { id: u.id, username: u.username, nickname: u.nickname, email: u.email, role: u.role, status: u.status, is_vip: !!u.is_vip, created_at: u.created_at }; });

      // Load posts data
      const [posts] = await pool.query('SELECT p.id, p.title, p.user_id, p.status, p.review_status, p.created_at, p.views, p.category_id, u.nickname, u.username, c.name AS category_name FROM posts p LEFT JOIN users u ON p.user_id = u.id LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC LIMIT 100');
      const safePosts = posts.map(function(p) { return { id: p.id, title: p.title, status: p.status, review_status: p.review_status, created_at: p.created_at, views: p.views, category_id: p.category_id, category_name: p.category_name, nickname: p.nickname, username: p.username }; });

      // Load bans data
      const [bans] = await pool.query('SELECT b.*, u.username, u.nickname FROM bans b JOIN users u ON b.user_id = u.id WHERE b.is_active = 1 ORDER BY b.created_at DESC LIMIT 50');
      const safeBans = bans.map(function(b) { return { id: b.id, user_id: b.user_id, username: b.username, nickname: b.nickname, reason: b.reason, expires_at: b.expires_at, created_at: b.created_at, is_permanent: b.is_permanent }; });

      // Load categories
      const [categories] = await pool.query('SELECT c.*, (SELECT COUNT(*) FROM posts p WHERE p.category_id = c.id) AS post_count FROM categories c ORDER BY c.sort_order ASC, c.id ASC');
      const safeCats = categories.map(function(c) { return { id: c.id, name: c.name, description: c.description, icon: c.icon, color: c.color, sort_order: c.sort_order, access_type: c.access_type, vip_level_required: c.vip_level_required, price: c.price, required_level: c.required_level, post_count: c.post_count }; });

      // Load promo requests
      const [promos] = await pool.query('SELECT pr.*, u.username, u.nickname, u.email FROM promo_requests pr LEFT JOIN users u ON pr.user_id = u.id ORDER BY pr.created_at DESC LIMIT 50');
      const safePromos = promos.map(function(p) { return { id: p.id, user_id: p.user_id, username: p.username, nickname: p.nickname, email: p.email, content: p.content, status: p.status, created_at: p.created_at, reviewed_at: p.reviewed_at }; });

      // Load redeem codes
      const [codes] = await pool.query('SELECT * FROM redemption_codes ORDER BY created_at DESC LIMIT 100');
      const safeCodes = codes.map(function(c) { return { id: c.id, code: c.code, points: c.points, max_uses: c.max_uses, use_count: c.use_count, reward_type: c.reward_type, reward_value: c.reward_value, is_active: c.is_active, expires_at: c.expires_at, created_at: c.created_at }; });

      // Load payment summary
      const [summaryRows] = await pool.query("SELECT COUNT(*) AS totalOrders, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingOrders, SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paidOrders, COALESCE(SUM(CASE WHEN status = 'paid' THEN amount_yuan ELSE 0 END), 0) AS paidAmountYuan FROM recharge_orders");
      const summary = summaryRows?.[0] || {};
      const [orders] = await pool.query('SELECT r.*, u.username, u.nickname FROM recharge_orders r LEFT JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC LIMIT 50');
      const safePayments = {
        totalOrders: Number(summary.totalOrders || 0),
        pendingOrders: Number(summary.pendingOrders || 0),
        paidOrders: Number(summary.paidOrders || 0),
        paidAmountYuan: Number(summary.paidAmountYuan || 0),
        orders: orders.map(function(o) { return { id: o.id, orderNo: o.order_no, tradeNo: o.trade_no, userId: o.user_id, username: o.username, nickname: o.nickname, amountYuan: Number(o.amount_yuan || 0), paymentMethod: o.payment_method, status: o.status, created_at: o.created_at }; })
      };

      // Load settings
      const settings = loadSettings();
      const adPlacements = settings.adPlacements || settings.site?.adPlacements || {};
      const adFeatureEnabled = Boolean(settings.adFeatureEnabled || settings.adEnabled);

      res.render('admin-react', {
        title: '管理后台',
        injectedData: {
          dashboard: { users: stats.users, posts: stats.posts, comments: stats.comments, views: stats.views, pendingReviews: stats.pendingReviews, approvedReviews: stats.approvedReviews, rejectedReviews: stats.rejectedReviews, reports: stats.reports, violations: stats.violations, forbiddenWords: stats.forbiddenWords },
          activity: { recentPosts: activity.recentPosts || [], recentUsers: activity.recentUsers || [] },
          queues: queues,
          users: safeUsers,
          posts: safePosts,
          bans: safeBans,
          categories: safeCats,
          promos: safePromos,
          redeemCodes: safeCodes,
          payments: safePayments,
          ads: { adFeatureEnabled: adFeatureEnabled, adPlacements: adPlacements },
          settings: { site: settings.site, mail: settings.mail, commerce: settings.commerce, moderation: settings.moderation, registration: settings.registration, mailTemplates: settings.mailTemplates }
        }
      });
    } catch (err) {
      console.error('[Admin React] 注入数据失败:', err.message);
      res.render('admin-react', { title: '管理后台', injectedData: { dashboard: {}, activity: {}, queues: {}, users: [], posts: [], bans: [], categories: [], promos: [], redeemCodes: [], payments: { totalOrders: 0, paidOrders: 0, pendingOrders: 0, paidAmountYuan: 0, orders: [] }, ads: { adFeatureEnabled: false, adPlacements: {} }, settings: {} } });
    }
  });
}

module.exports = registerAdminReactPage;
