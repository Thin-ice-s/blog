const { createAdminAuth } = require('../shared');

function registerAdminRedeemCodeListRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.get('/api/admin/redeem-codes', isAdmin, async (req, res) => {
    try {
      const [codes] = await pool.query(
        `SELECT *,
                GREATEST(max_uses - used_count, 0) AS remaining_uses
         FROM redemption_codes
         ORDER BY created_at DESC
         LIMIT 100`
      );
      res.json({ success: true, codes: (codes || []).map(c => ({
        ...c,
        reward_type: c.reward_type || 'exp',
        reward_value: Number(c.reward_value || c.exp_value || 0)
      })) });
    } catch (err) {
      res.status(500).json({ success: false, message: '加载兑换码失败' });
    }
  });
}

module.exports = registerAdminRedeemCodeListRoutes;
