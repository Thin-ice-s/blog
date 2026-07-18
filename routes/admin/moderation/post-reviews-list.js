const { createAdminAuth } = require('../shared');

function registerAdminPostReviewListRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.get('/api/admin/post-reviews', isAdmin, async (req, res) => {
    try {
      const [posts] = await pool.query(
        `SELECT p.id, p.title, p.review_status, p.review_reason, p.review_deadline, p.reviewed_at,
                p.created_at, p.status,
                LEFT(REPLACE(REPLACE(COALESCE(p.content, ''), '\r', ' '), '\n', ' '), 180) AS content_preview,
                u.username, u.nickname, c.name AS category_name
         FROM posts p
         LEFT JOIN users u ON p.user_id = u.id
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.review_status = 'pending'
         ORDER BY p.review_deadline ASC, p.created_at DESC`
      );
      const [statsRows] = await pool.query(
        `SELECT review_status, COUNT(*) AS count
         FROM posts
         GROUP BY review_status`
      );
      const stats = (statsRows || []).reduce((acc, row) => {
        acc[row.review_status || 'unknown'] = Number(row.count || 0);
        return acc;
      }, {});
      res.json({ success: true, posts: posts || [], stats });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取帖子审核列表失败' });
    }
  });
}

module.exports = registerAdminPostReviewListRoutes;
