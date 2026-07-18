const { createAdminAuth } = require('../shared');

function registerAdminPromoRequestRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.get('/api/admin/promo-requests', isAdmin, async (req, res) => {
    try {
      const [requests] = await pool.query(
        `SELECT pr.id, pr.user_id, pr.platforms, pr.description, pr.status, pr.exp_reward,
                pr.admin_note, pr.created_at, pr.updated_at,
                u.username, u.nickname, u.email, u.level, u.exp
         FROM promo_requests pr
         LEFT JOIN users u ON pr.user_id = u.id
         ORDER BY pr.created_at DESC`
      );

      const [statsRows] = await pool.query(
        `SELECT status, COUNT(*) AS count
         FROM promo_requests
         GROUP BY status`
      );

      const stats = { total: 0, pending: 0, approved: 0, rejected: 0 };
      for (const row of statsRows || []) {
        const key = String(row.status || '').toLowerCase();
        const count = Number(row.count || 0);
        stats.total += count;
        if (Object.prototype.hasOwnProperty.call(stats, key)) {
          stats[key] = count;
        }
      }

      res.json({ success: true, requests: requests || [], stats });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取推广申请失败' });
    }
  });
}

module.exports = registerAdminPromoRequestRoutes;
