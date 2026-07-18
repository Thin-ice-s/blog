// 原币兑换兑换码 API
const { createCommerceContext } = require('./shared');

function registerCoinExchangeRoute(app, pool, helpers = {}) {
  const isLogin = helpers.isLogin || (() => {});
  const { addOriginalCoins, getOriginalCoinBalance } = helpers;
  const { generateOrderNo } = helpers;

  // POST /api/redeem/exchange - 用原币兑换兑换码
  app.post('/api/redeem/exchange', isLogin, async (req, res) => {
    try {
      const rewardType = String(req.body.rewardType || 'points').toLowerCase();
      const rewardValue = Math.max(1, Number(req.body.rewardValue) || 0);
      const userId = req.session.user.id;

      // Validate reward type
      if (!['points', 'vip', 'exp'].includes(rewardType)) {
        return res.json({ success: false, message: '奖励类型无效' });
      }

      // Calculate cost (configurable via helpers)
      const settings = typeof helpers.loadSettings === 'function' ? helpers.loadSettings() : {};
      const exchangeRate = Number(settings.commerce?.coinExchangeRate || 0.02);
      let coinCost = 0;
      if (rewardType === 'vip') {
        // VIP: 原币 per month
        coinCost = Math.round(rewardValue * 10);
      } else if (rewardType === 'points') {
        // Points: 原币 per point
        coinCost = Math.round(rewardValue * exchangeRate);
      } else {
        // Exp: 原币 per exp
        coinCost = Math.max(1, Math.round(rewardValue * 0.01));
      }
      if (coinCost < 1) coinCost = 1;

      // Check balance
      const balance = await getOriginalCoinBalance(pool, userId);
      if (typeof balance !== 'number' || balance < coinCost) {
        return res.json({
          success: false,
          message: '原币不足，需要 ' + coinCost + ' 原币，当前余额 ' + (balance || 0) + ' 原币'
        });
      }

      // Create redemption code
      const codeChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 12; i++) {
        code += codeChars[Math.floor(Math.random() * codeChars.length)];
      }

      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        // Insert the code as belonging to the user (created_by = userId)
        await connection.query(
          'INSERT INTO redemption_codes (code, exp_value, reward_type, reward_value, max_uses, max_per_user, used_count, is_active, created_by) VALUES (?, ?, ?, ?, 1, 1, 0, 1, ?)',
          [code, rewardValue, rewardType, rewardValue, userId]
        );

        // Deduct original coins
        const newBalance = Math.max(0, Number(balance) - coinCost);
        await connection.query(
          'UPDATE users SET original_coins = ? WHERE id = ?',
          [newBalance, userId]
        );
        await connection.query(
          'INSERT INTO original_coin_logs (user_id, action, coin_change, balance_after, description, operator_id) VALUES (?, ?, ?, ?, ?, ?)',
          [userId, 'exchange_code', -coinCost, newBalance, '兑换 ' + rewardType + ' 类型兑换码（价值 ' + rewardValue + '）', null]
        );

        await connection.commit();
        res.json({
          success: true,
          message: '兑换成功！已扣除 ' + coinCost + ' 原币',
          code: code,
          rewardType: rewardType,
          rewardValue: rewardValue,
          coinCost: coinCost,
          newBalance: newBalance,
          redeemUrl: '/redeem'
        });
      } catch (err) {
        await connection.rollback();
        throw err;
      } finally {
        connection.release();
      }
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '兑换失败' });
    }
  });
}

module.exports = registerCoinExchangeRoute;
