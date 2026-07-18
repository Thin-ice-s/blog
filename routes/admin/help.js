// [stable] 帮助管理列表 API — 为 React 后台提供 JSON 数据
const { createAdminAuth } = require('../shared');

function registerAdminHelpApiRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  // 获取帮助文章列表
  app.get('/api/admin/help', isAdmin, async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT id, title, content, sort_order, created_at, updated_at
         FROM help_articles
         ORDER BY sort_order ASC, created_at ASC`
      );
      res.json({ success: true, articles: rows || [] });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取帮助文章失败' });
    }
  });

  // 保存（新增或更新）帮助文章
  app.post('/api/admin/help', isAdmin, async (req, res) => {
    const { id, title, content, sort_order } = req.body;
    if (!title || !title.trim()) return res.json({ success: false, message: '标题不能为空' });
    try {
      if (id) {
        await pool.query(
          'UPDATE help_articles SET title = ?, content = ?, sort_order = ? WHERE id = ?',
          [title.trim(), content || '', parseInt(sort_order) || 0, id]
        );
      } else {
        await pool.query(
          'INSERT INTO help_articles (title, content, sort_order) VALUES (?, ?, ?)',
          [title.trim(), content || '', parseInt(sort_order) || 0]
        );
      }
      res.json({ success: true, message: '保存成功' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 删除帮助文章
  app.post('/api/admin/help/delete/:id', isAdmin, async (req, res) => {
    try {
      await pool.query('DELETE FROM help_articles WHERE id = ?', [req.params.id]);
      res.json({ success: true, message: '删除成功' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });
}

module.exports = registerAdminHelpApiRoutes;
