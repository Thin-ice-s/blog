const { createAdminAuth } = require('../shared');

function registerAdminRedeemCodeToggleRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.post('/api/admin/redeem-codes/:id/toggle', isAdmin, async (req, res) => {
    try {
      await pool.query('UPDATE redemption_codes SET is_active = NOT is_active WHERE id = ?', [req.params.id]);
      res.json({ success: true, message: 'Redeem code status updated' });
    } catch (err) {
      res.status(500).json({ success: false, message: 'Failed to toggle redeem code status' });
    }
  });
}

module.exports = registerAdminRedeemCodeToggleRoute;
