// [stable] 全服奖励管理 API — 为 React 后台提供 JSON 数据
const { createAdminAuth } = require('../shared');

function registerAdminRewardApiRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  // 获取奖励记录与用户数
  app.get('/api/admin/rewards', isAdmin, async (req, res) => {
    try {
      const [totalUsers] = await pool.query("SELECT COUNT(*) as cnt FROM users WHERE status = 'active'");
      const [recentRewards] = await pool.query(
        "SELECT * FROM notifications WHERE type = 'global_reward' ORDER BY created_at DESC LIMIT 20"
      );
      res.json({
        success: true,
        totalUsers: totalUsers[0].cnt,
        recentRewards: recentRewards || []
      });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取全服奖励数据失败' });
    }
  });

  // 全服奖励发放
  app.post('/api/admin/rewards/global', isAdmin, async (req, res) => {
    const { expAmount, reason } = req.body;
    if (!expAmount || expAmount < 1) return res.json({ success: false, message: '经验值无效' });
    if (expAmount > 10000) return res.json({ success: false, message: '单次全服奖励不能超过 10000 经验' });
    if (!reason || !reason.trim()) return res.json({ success: false, message: '请填写奖励原因' });

    try {
      const adminName = req.session.user.nickname || req.session.user.username;
      const [users] = await pool.query("SELECT id FROM users WHERE status = 'active'");
      let sentCount = 0;
      for (const user of users) {
        await pool.query('UPDATE users SET exp = exp + ? WHERE id = ?', [expAmount, user.id]);
        await pool.query('UPDATE users SET level = FLOOR(exp / 100) + 1 WHERE id = ?', [user.id]);
        await pool.query(
          'INSERT INTO exp_logs (user_id, action, exp_change, description) VALUES (?, ?, ?, ?)',
          [user.id, 'global_reward', expAmount, `全服奖励：${reason.trim()}`]
        );
        await pool.query(
          'INSERT INTO notifications (user_id, type, content, related_id, is_read) VALUES (?, ?, ?, ?, 0)',
          [user.id, 'global_reward', `🎉 全服奖励：${adminName} 赠送你 ${expAmount} 经验，原因：${reason.trim()}`, expAmount]
        );
        sentCount++;
      }
      await pool.query(
        'INSERT INTO exp_logs (user_id, action, exp_change, description) VALUES (?, ?, ?, ?)',
        [req.session.user.id, 'global_reward_admin', 0, `向全服 ${sentCount} 位用户发放 ${expAmount} 经验，原因：${reason.trim()}`]
      );
      res.json({ success: true, message: `全服奖励已发放，共 ${sentCount} 位用户获得 ${expAmount} 经验` });
    } catch (err) {
      console.error('全服奖励发放失败:', err.message);
      res.status(500).json({ success: false, message: '发放失败: ' + err.message });
    }
  });

  // 单个用户奖励
  app.post('/api/admin/rewards/single', isAdmin, async (req, res) => {
    const { userId, expAmount, reason } = req.body;
    if (!userId || !expAmount || expAmount < 1) return res.json({ success: false, message: '用户或经验值无效' });
    if (!reason || !reason.trim()) return res.json({ success: false, message: '请填写奖励原因' });

    try {
      const adminName = req.session.user.nickname || req.session.user.username;
      const [user] = await pool.query('SELECT id, nickname, username FROM users WHERE id = ?', [userId]);
      if (user.length === 0) return res.json({ success: false, message: '用户不存在' });

      await pool.query('UPDATE users SET exp = exp + ? WHERE id = ?', [expAmount, userId]);
      await pool.query('UPDATE users SET level = FLOOR(exp / 100) + 1 WHERE id = ?', [userId]);
      await pool.query(
        'INSERT INTO exp_logs (user_id, action, exp_change, description) VALUES (?, ?, ?, ?)',
        [userId, 'admin_reward', expAmount, `管理员奖励：${reason.trim()}`]
      );
      await pool.query(
        'INSERT INTO notifications (user_id, type, content, related_id, is_read) VALUES (?, ?, ?, ?, 0)',
        [userId, 'global_reward', `🎁 你获得了 ${expAmount} 经验，奖励原因：${reason.trim()}`, expAmount]
      );
      res.json({ success: true, message: `已向 ${user[0].nickname || user[0].username} 奖励 ${expAmount} 经验` });
    } catch (err) {
      res.status(500).json({ success: false, message: '发放失败: ' + err.message });
    }
  });
}

module.exports = registerAdminRewardApiRoutes;
