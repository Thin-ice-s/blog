const { createAdminAuth } = require('./shared');
const { formatRechargeOrderRow } = require('../../utils/commerce-core');

function normalizeFilter(value) {
  return String(value || '').trim();
}

async function registerAdminPaymentRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.get('/api/admin/payments/orders', isAdmin, async (req, res) => {
    try {
      const q = normalizeFilter(req.query.q);
      const status = normalizeFilter(req.query.status).toLowerCase();
      const paymentMethod = normalizeFilter(req.query.paymentMethod).toLowerCase();
      const anomaly = normalizeFilter(req.query.anomaly).toLowerCase();
      const page = Math.max(1, Number(req.query.page) || 1);
      const pageSize = Math.min(100, Math.max(10, Number(req.query.pageSize) || 20));
      const offset = (page - 1) * pageSize;

      const where = [];
      const params = [];

      if (q) {
        where.push('(r.order_no LIKE ? OR r.trade_no LIKE ? OR u.username LIKE ? OR u.nickname LIKE ?)');
        const like = `%${q}%`;
        params.push(like, like, like, like);
      }

      if (['pending', 'paid', 'cancelled', 'refunded'].includes(status)) {
        where.push('r.status = ?');
        params.push(status);
      }

      if (['alipay', 'manual', 'points'].includes(paymentMethod)) {
        where.push('r.payment_method = ?');
        params.push(paymentMethod);
      }

      if (anomaly === 'pending' || anomaly === 'missing_trade_no' || anomaly === 'alipay_pending') {
        if (anomaly === 'pending') {
          where.push("r.status = 'pending'");
        } else if (anomaly === 'missing_trade_no') {
          where.push("r.status = 'paid' AND (r.trade_no IS NULL OR r.trade_no = '')");
        } else if (anomaly === 'alipay_pending') {
          where.push("r.payment_method = 'alipay' AND r.status = 'pending'");
        }
      }

      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

      const [countRows] = await pool.query(
        `SELECT COUNT(*) AS total
         FROM recharge_orders r
         LEFT JOIN users u ON u.id = r.user_id
         ${whereSql}`,
        params
      );

      const [rows] = await pool.query(
        `SELECT r.*, u.username, u.nickname, u.email
         FROM recharge_orders r
         LEFT JOIN users u ON u.id = r.user_id
         ${whereSql}
         ORDER BY r.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );

      const [summaryRows] = await pool.query(
        `SELECT
           COUNT(*) AS totalOrders,
           SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) AS pendingOrders,
           SUM(CASE WHEN r.status = 'paid' THEN 1 ELSE 0 END) AS paidOrders,
           SUM(CASE WHEN r.payment_method = 'alipay' THEN 1 ELSE 0 END) AS alipayOrders,
           SUM(CASE WHEN r.payment_method = 'alipay' AND (r.trade_no IS NULL OR r.trade_no = '') AND r.status = 'paid' THEN 1 ELSE 0 END) AS alipayMissingTradeNo,
           SUM(CASE WHEN r.payment_method = 'alipay' AND r.status = 'pending' THEN 1 ELSE 0 END) AS alipayPending,
           COALESCE(SUM(CASE WHEN r.status = 'paid' THEN r.amount_yuan ELSE 0 END), 0) AS paidAmountYuan
         FROM recharge_orders r`
      );

      const total = Number(countRows?.[0]?.total || 0);
      const summary = summaryRows?.[0] || {};

      res.json({
        success: true,
        orders: rows.map(row => formatRechargeOrderRow(row)),
        users: rows.map(row => ({
          username: row.username,
          nickname: row.nickname,
          email: row.email
        })),
        total,
        page,
        pageSize,
        summary: {
          totalOrders: Number(summary.totalOrders || 0),
          pendingOrders: Number(summary.pendingOrders || 0),
          paidOrders: Number(summary.paidOrders || 0),
          alipayOrders: Number(summary.alipayOrders || 0),
          alipayMissingTradeNo: Number(summary.alipayMissingTradeNo || 0),
          alipayPending: Number(summary.alipayPending || 0),
          paidAmountYuan: Number(summary.paidAmountYuan || 0)
        }
      });
    } catch (err) {
      console.error('[ADMIN PAYMENTS] list failed:', err && err.stack ? err.stack : err);
      res.status(500).json({ success: false, message: 'Failed to load payment orders' });
    }
  });
}

module.exports = registerAdminPaymentRoutes;
