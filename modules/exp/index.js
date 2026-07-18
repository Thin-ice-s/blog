// 经验值系统模块

module.exports.init = function initExpModule(app, pool, helpers) {
  const { isLogin, isAdmin } = helpers;

  // 经验值流水
  app.get('/exp-logs', isLogin, async (req, res) => {
    try {
      const [logs] = await pool.query(
        'SELECT * FROM exp_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 100',
        [req.session.user.id]
      );
      res.render('exp-logs', { title: '经验值流水', logs });
    } catch (err) {
      res.status(500).render('error', { message: '获取经验值流水失败' });
    }
  });

  // 管理员查看所有经验值流水
  app.get('/api/admin/exp-logs', isAdmin, async (req, res) => {
    try {
      const { userId, page = 1 } = req.query;
      const pageSize = 50;
      const offset = (page - 1) * pageSize;
      let query = `SELECT e.*, u.username, u.nickname FROM exp_logs e JOIN users u ON e.user_id = u.id`;
      let params = [];
      if (userId) {
        query += ' WHERE e.user_id = ?';
        params.push(parseInt(userId));
      }
      query += ' ORDER BY e.created_at DESC LIMIT ? OFFSET ?';
      params.push(pageSize, offset);

      const [logs] = await pool.query(query, params);
      res.json({ success: true, logs });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 注册登录奖励和每日任务等经验值入口
  // 具体逻辑通常由 app.js 或其他业务路由调用

  // 注册侧边栏排行榜
  helpers.registerSidebarWidget({
    placement: 'right',
    weight: 40,
    title: '🏅 等级榜',
    render: async () => {
      try {
        const [users] = await pool.query(
          'SELECT username, nickname, level, exp FROM users WHERE role != \'admin\' ORDER BY level DESC, exp DESC LIMIT 5'
        );
        if (users.length === 0) return '';
        let html = '<div class="sidebar-card"><h4>🏅 等级榜</h4>';
        users.forEach((u, i) => {
          const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
          html += `<div class="sidebar-item" style="flex-direction:column;"><span>${medal} ${u.nickname || u.username}</span><span class="sidebar-item-meta">Lv.${u.level} · ${u.exp} 经验</span></div>`;
        });
        html += '</div>';
        return html;
      } catch (err) {
        return '';
      }
    }
  });

  console.log('🏅 经验值系统模块已加载');
};
