// 公告管理 API
const { createAdminAuth } = require('./shared');

function registerAdminAnnouncementApiRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.get('/api/admin/announcements', isAdmin, async (req, res) => {
    try {
      const [rows] = await pool.query(
        `SELECT a.*, u.nickname AS creator_name, u.username AS creator_username
         FROM announcements a
         LEFT JOIN users u ON a.created_by = u.id
         ORDER BY a.created_at DESC`
      );
      res.json({ success: true, announcements: rows || [] });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '获取公告失败' });
    }
  });

  app.post('/api/admin/announcements', isAdmin, async (req, res) => {
    try {
      const title = String(req.body?.title || '').trim();
      const content = String(req.body?.content || '').trim();
      const isActive = req.body?.is_active === false || req.body?.is_active === 0 || req.body?.is_active === '0' ? 0 : 1;
      if (!title || !content) {
        return res.status(400).json({ success: false, message: '标题和内容不能为空' });
      }
      const [result] = await pool.query(
        'INSERT INTO announcements (title, content, is_active, created_by) VALUES (?, ?, ?, ?)',
        [title, content, isActive, req.session.user.id]
      );
      res.json({ success: true, message: '创建成功', id: result.insertId });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '创建失败' });
    }
  });

  async function updateAnnouncement(req, res) {
    try {
      const id = Number(req.params.id);
      const title = String(req.body?.title || '').trim();
      const content = String(req.body?.content || '').trim();
      const isActive = req.body?.is_active === false || req.body?.is_active === 0 || req.body?.is_active === '0' ? 0 : 1;
      if (!id) return res.status(400).json({ success: false, message: '无效 ID' });
      if (!title || !content) {
        return res.status(400).json({ success: false, message: '标题和内容不能为空' });
      }
      await pool.query(
        'UPDATE announcements SET title = ?, content = ?, is_active = ? WHERE id = ?',
        [title, content, isActive, id]
      );
      res.json({ success: true, message: '更新成功' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '更新失败' });
    }
  }

  app.put('/api/admin/announcements/:id', isAdmin, updateAnnouncement);
  app.post('/api/admin/announcements/:id', isAdmin, updateAnnouncement);

  app.delete('/api/admin/announcements/:id', isAdmin, async (req, res) => {
    try {
      await pool.query('DELETE FROM announcements WHERE id = ?', [req.params.id]);
      res.json({ success: true, message: '删除成功' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '删除失败' });
    }
  });
}

module.exports = registerAdminAnnouncementApiRoutes;
