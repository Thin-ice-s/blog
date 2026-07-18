const { createLoginGuard, createCommerceContext } = require('./shared');

function registerRechargeResultRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const { formatRechargeOrderRow } = createCommerceContext(helpers);

  app.get('/recharge/result', isLogin, async (req, res) => {
    try {
      const orderNo = String(req.query.orderNo || req.query.order_no || '').trim();
      if (!orderNo) {
        return res.redirect('/wallet');
      }

      const [rows] = await pool.query(
        `SELECT order_no, user_id, amount_yuan, points, payment_method, status, paid_at, trade_no, note, created_at
         FROM recharge_orders
         WHERE order_no = ? AND user_id = ? LIMIT 1`,
        [orderNo, req.session.user.id]
      );

      if (!rows || rows.length === 0) {
        return res.status(404).render('error', { message: '未找到充值订单' });
      }

      return res.render('recharge-result', {
        title: '充值结果',
        order: formatRechargeOrderRow(rows[0]),
        walletUrl: '/wallet',
        rechargeUrl: '/recharge'
      });
    } catch (err) {
      console.error('[RECHARGE RESULT] 加载失败:', err && err.stack ? err.stack : err);
      return res.status(500).render('error', { message: '充值结果页加载失败' });
    }
  });
}

module.exports = registerRechargeResultRoute;
