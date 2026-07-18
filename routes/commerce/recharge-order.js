const { createLoginGuard, createCommerceContext } = require('./shared');

function registerRechargeOrderRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const { formatRechargeOrderRow } = createCommerceContext(helpers);

  app.get('/api/recharge/orders/:orderNo', isLogin, async (req, res) => {
    try {
      const orderNo = String(req.params.orderNo || '').trim();
      if (!orderNo) {
        return res.status(400).json({ success: false, message: 'Order number is required' });
      }

      const [rows] = await pool.query(
        `SELECT order_no, user_id, amount_yuan, points, payment_method, status, paid_at, trade_no, note, created_at
         FROM recharge_orders
         WHERE order_no = ? AND user_id = ? LIMIT 1`,
        [orderNo, req.session.user.id]
      );

      if (!rows || rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Recharge order not found' });
      }

      return res.json({
        success: true,
        order: formatRechargeOrderRow(rows[0])
      });
    } catch (err) {
      console.error('[API RECHARGE ORDER] 查询失败:', err && err.stack ? err.stack : err);
      return res.status(500).json({
        success: false,
        message: err && err.message ? err.message : 'Recharge order lookup failed'
      });
    }
  });
}

module.exports = registerRechargeOrderRoute;
