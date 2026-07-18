function registerAdminPostPurchaseRoutes(app, pool, helpers = {}) {
  const isAdmin = helpers.isAdmin || ((req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') return next();
    return res.status(403).render('error', { message: '没有权限' });
  });

  app.get('/api/admin/posts/:id/purchases', isAdmin, async (req, res) => {
    try {
      const [purchases] = await pool.query(
        `SELECT pp.id, pp.order_no, pp.user_id, pp.post_id, pp.paid_points, pp.payment_method, pp.status, pp.purchased_at, pp.created_at,
                u.username, u.nickname
         FROM post_purchases pp
         LEFT JOIN users u ON pp.user_id = u.id
         WHERE pp.post_id = ?
         ORDER BY pp.created_at DESC`,
        [req.params.id]
      );
      res.json({ success: true, purchases: purchases || [] });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取帖子购买记录失败' });
    }
  });
}

module.exports = registerAdminPostPurchaseRoutes;
