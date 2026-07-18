const { createAdminPostGuard } = require('./status-shared');

function registerAdminPostListRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminPostGuard(helpers);

  app.get('/api/admin/posts', isAdmin, async (req, res) => {
    try {
      const q = String(req.query.q || '').trim();
      const status = String(req.query.status || '').trim();
      const reviewStatus = String(req.query.review_status || req.query.reviewStatus || '').trim();
      const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
      const offset = Math.max(0, Number(req.query.offset) || 0);
      const params = [];
      const where = ['1=1'];
      if (q) {
        where.push('(CAST(p.id AS CHAR) = ? OR p.title LIKE ? OR u.username LIKE ? OR u.nickname LIKE ?)');
        params.push(q, `%${q}%`, `%${q}%`, `%${q}%`);
      }
      if (status) {
        where.push('p.status = ?');
        params.push(status);
      }
      if (reviewStatus) {
        where.push('p.review_status = ?');
        params.push(reviewStatus);
      }
      const [posts] = await pool.query(
        `SELECT p.id, p.title, p.user_id, p.status, p.review_status, p.created_at, p.views,
                p.category_id, p.is_sticky, p.is_featured, p.access_type, p.purchase_price,
                u.nickname, u.username, c.name AS category_name
         FROM posts p
         LEFT JOIN users u ON p.user_id = u.id
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE ${where.join(' AND ')}
         ORDER BY p.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );
      const [cats] = await pool.query(
        'SELECT id, name FROM categories ORDER BY sort_order ASC, id ASC'
      );
      res.json({
        success: true,
        posts: posts || [],
        categories: cats || []
      });
    } catch (err) {
      console.error('获取帖子列表失败:', err.message);
      res.status(500).json({ success: false, message: '获取帖子列表失败' });
    }
  });
}

module.exports = registerAdminPostListRoutes;
