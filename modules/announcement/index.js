// 网站公告模块

const NAV_ANNOUNCEMENT_LIMIT = 5;

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripAnnouncementText(text) {
  return String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildAnnouncementText(title, content) {
  const safeTitle = stripAnnouncementText(title);
  const safeContent = stripAnnouncementText(content);

  if (safeTitle && safeContent) {
    return `${safeTitle} - ${safeContent}`;
  }

  return safeContent || safeTitle || '欢迎来到本站主页';
}

function normalizeAnnouncement(row) {
  const title = stripAnnouncementText(row.title) || '公告';
  const content = stripAnnouncementText(row.content);

  return {
    id: row.id,
    title,
    content,
    displayText: buildAnnouncementText(title, content),
    created_at: row.created_at
  };
}

module.exports.init = function initAnnouncementModule(app, pool, helpers) {
  const { isAdmin } = helpers;

  // 将启用中的公告加载到全站导航中
  app.use(async (req, res, next) => {
    const siteName = String(res.locals?.site?.name || '本站').trim();

    try {
      const [rows] = await pool.query(
        `SELECT id, title, content, created_at
         FROM announcements
         WHERE is_active = 1
         ORDER BY created_at DESC, id DESC
         LIMIT ?`,
        [NAV_ANNOUNCEMENT_LIMIT]
      );

      const items = Array.isArray(rows) ? rows.map(normalizeAnnouncement).filter(item => item.displayText) : [];

      res.locals.navAnnouncements = items.length > 0 ? items : [
        {
          id: 0,
          title: `欢迎来到 ${siteName} 论坛`,
          content: '',
          displayText: `欢迎来到 ${siteName} 论坛`
        }
      ];
    } catch (err) {
      res.locals.navAnnouncements = [
        {
          id: 0,
          title: `欢迎来到 ${siteName} 论坛`,
          content: '',
          displayText: `欢迎来到 ${siteName} 论坛`
        }
      ];
    }

    next();
  });

  // 注册侧边栏组件：最新公告
  helpers.registerSidebarWidget({
    placement: 'right',
    weight: 5,
    title: '📣 网站公告',
    render: async () => {
      try {
        const [rows] = await pool.query(
          `SELECT id, title, content, created_at
           FROM announcements
           WHERE is_active = 1
           ORDER BY created_at DESC, id DESC
           LIMIT 5`
        );

        if (!rows || rows.length === 0) return '';

        let html = '<div class="sidebar-card">';
        html += '<h4>📣 网站公告</h4>';
        rows.forEach((row) => {
          const item = normalizeAnnouncement(row);
          html += '<div class="sidebar-item" style="cursor:default;flex-direction:column;">';
          html += `<div class="sidebar-item-title" style="font-weight:600;">${escapeHtml(item.title)}</div>`;
          html += `<div class="sidebar-item-meta">${escapeHtml(item.displayText)}</div>`;
          html += `<div class="sidebar-item-meta">${new Date(item.created_at).toLocaleDateString('zh-CN')}</div>`;
          html += '</div>';
        });
        html += '</div>';
        return html;
      } catch (err) {
        return '';
      }
    }
  });

  // ===== 后台路由 =====
  app.get('/admin/announcements', isAdmin, async (req, res) => {
    try {
      const [list] = await pool.query('SELECT * FROM announcements ORDER BY created_at DESC, id DESC');
      res.render('admin-announcements', { title: '公告管理', announcements: list });
    } catch (err) {
      res.status(500).render('error', { message: '获取公告列表失败' });
    }
  });

  // 新增公告
  app.post('/api/admin/announcements', isAdmin, async (req, res) => {
    const title = String(req.body.title || '').trim();
    const content = String(req.body.content || '').trim();

    if (!title || !content) {
      return res.json({ success: false, message: '公告标题和内容不能为空' });
    }

    try {
      const [result] = await pool.query(
        'INSERT INTO announcements (title, content, created_by) VALUES (?, ?, ?)',
        [title, content, req.session.user.id]
      );
      res.json({ success: true, message: '公告创建成功', id: result.insertId });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 更新公告
  app.put('/api/admin/announcements/:id', isAdmin, async (req, res) => {
    const title = String(req.body.title || '').trim();
    const content = String(req.body.content || '').trim();
    const isActive = req.body.is_active;
    const activeValue = isActive === false || isActive === 0 || isActive === '0' || isActive === 'false' ? 0 : 1;

    if (!title || !content) {
      return res.json({ success: false, message: '公告标题和内容不能为空' });
    }

    try {
      await pool.query(
        'UPDATE announcements SET title = ?, content = ?, is_active = ? WHERE id = ?',
        [title, content, activeValue, req.params.id]
      );
      res.json({ success: true, message: '公告更新成功' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 删除公告
  app.delete('/api/admin/announcements/:id', isAdmin, async (req, res) => {
    try {
      await pool.query('DELETE FROM announcements WHERE id = ?', [req.params.id]);
      res.json({ success: true, message: '删除成功' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 注册后台导航入口
  helpers.registerAdminNavItem({ label: '公告管理', url: '/admin/announcements', icon: '📣' });

  console.log('📣 公告模块已加载');
};
