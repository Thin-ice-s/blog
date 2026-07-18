// 后台邀请码管理 API
const { createAdminAuth } = require('./shared');
const { generateInviteCode } = require('../../utils/invite-codes');

function registerAdminInviteCodeRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.post('/api/admin/invite-codes/generate', isAdmin, async (req, res) => {
    try {
      const inviterId = req.body.inviterId || (req.session.user && req.session.user.id) || null;
      const options = {
        maxUses: parseInt(req.body.maxUses, 10) || 0,
        rewardPoints: parseInt(req.body.rewardPoints, 10) || 10,
        inviterRewardPoints: parseInt(req.body.inviterRewardPoints, 10) || 5
      };
      const code = await generateInviteCode(pool, inviterId, options);
      res.json({ success: true, code });
    } catch (err) {
      res.json({ success: false, message: err.message });
    }
  });

  app.get('/api/admin/invite-codes', isAdmin, async (req, res) => {
    try {
      const [rows] = await pool.query(
        'SELECT c.*, u.nickname AS inviter_name FROM invite_codes c LEFT JOIN users u ON c.inviter_id = u.id ORDER BY c.created_at DESC'
      );
      res.json({ success: true, data: rows });
    } catch (err) {
      res.json({ success: false, message: err.message });
    }
  });

  app.post('/api/admin/invite-codes/:id/toggle', isAdmin, async (req, res) => {
    try {
      await pool.query('UPDATE invite_codes SET is_active = NOT is_active WHERE id = ?', [req.params.id]);
      res.json({ success: true });
    } catch (err) {
      res.json({ success: false, message: err.message });
    }
  });
}

module.exports = registerAdminInviteCodeRoutes;
