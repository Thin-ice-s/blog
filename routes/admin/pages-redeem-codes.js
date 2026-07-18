const { createAdminPageHelpers } = require('./pages-shared');

function registerAdminRedeemCodesPageRoute(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);

  app.get('/admin/redeem-codes', isAdmin, async (req, res) => {
    try {
      const [codes] = await pool.query(
        `SELECT *,
                GREATEST(max_uses - used_count, 0) AS remaining_uses
         FROM redemption_codes
         ORDER BY created_at DESC
         LIMIT 100`
      );
      res.render('admin/redeem-codes', { title: '兑换码管理', codes: codes || [] });
    } catch (err) {
      res.status(500).render('error', { message: '兑换码页面加载失败' });
    }
  });
}

module.exports = registerAdminRedeemCodesPageRoute;
