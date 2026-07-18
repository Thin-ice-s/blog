const { createAdminAuth } = require('../shared');

function registerAdminOriginalCoinsRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const { addOriginalCoins, getOriginalCoinLogs } = helpers;

  // POST /api/admin/original-coins/adjust - 管理员调整用户原币
  app.post('/api/admin/original-coins/adjust', isAdmin, async (req, res) => {
    try {
      const { userId, coinChange, description } = req.body;
      const safeUserId = Math.max(0, Number(userId) || 0);
      const safeCoinChange = Number(coinChange) || 0;
      const safeDescription = String(description || '').trim();

      if (!safeUserId) {
        return res.json({ success: false, message: '用户ID无效' });
      }
      if (safeCoinChange === 0) {
        return res.json({ success: false, message: '调整数量不能为0' });
      }

      if (typeof addOriginalCoins !== 'function') {
        return res.status(500).json({ success: false, message: '原币功能未就绪' });
      }

      const result = await addOriginalCoins(pool, {
        userId: safeUserId,
        coinChange: safeCoinChange,
        action: safeCoinChange > 0 ? 'admin_add' : 'admin_deduct',
        description: safeDescription || (safeCoinChange > 0 ? '管理员发放' : '管理员扣除'),
        operatorId: req.session.user.id
      });

      return res.json({
        success: true,
        message: '调整成功',
        data: result
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message || '调整失败' });
    }
  });

  // GET /api/admin/original-coins/logs?userId=X - 查看用户原币流水
  app.get('/api/admin/original-coins/logs', isAdmin, async (req, res) => {
    try {
      const userId = Math.max(0, Number(req.query.userId) || 0);
      const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));

      if (!userId) {
        return res.json({ success: false, message: '用户ID无效' });
      }

      if (typeof getOriginalCoinLogs !== 'function') {
        return res.status(500).json({ success: false, message: '原币功能未就绪' });
      }

      const logs = await getOriginalCoinLogs(pool, userId, limit);
      return res.json({ success: true, logs });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message || '查询失败' });
    }
  });
}

module.exports = registerAdminOriginalCoinsRoutes;
