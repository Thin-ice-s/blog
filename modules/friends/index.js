// 好友系统模块 - 自动关注管理员，维护互相关系

module.exports.init = function initFriendsModule(app, pool, helpers) {
  const { isLogin } = helpers;

  // 用户注册后自动关注管理员
  helpers.registerHook('onUserRegister', async ({ userId }) => {
    try {
      const [admins] = await pool.query("SELECT id FROM users WHERE role = 'admin'");
      for (const admin of admins) {
        if (admin.id === userId) continue;
        await pool.query('INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)', [userId, admin.id]);
        await pool.query('INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)', [admin.id, userId]);
      }
    } catch (err) {
      console.error('自动关注管理员失败:', err.message);
    }
  });

  // 初始化时建立全站双向关注关系
  (async () => {
    try {
      const [admins] = await pool.query("SELECT id FROM users WHERE role = 'admin'");
      const [allUsers] = await pool.query('SELECT id FROM users');

      for (const admin of admins) {
        for (const u of allUsers) {
          if (u.id === admin.id) continue;
          await pool.query('INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)', [u.id, admin.id]);
          await pool.query('INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)', [admin.id, u.id]);
        }
      }

      console.log('👥 好友关系初始化完成（包括管理员）');
    } catch (err) {
      console.error('好友关系初始化失败:', err.message);
    }
  })();

  // 获取好友列表
  app.get('/api/friends', isLogin, async (req, res) => {
    try {
      const userId = req.session.user.id;
      const [rows] = await pool.query(
        `SELECT u.id, u.username, u.nickname, u.avatar, u.level, u.bio
         FROM users u
         WHERE EXISTS (SELECT 1 FROM follows WHERE follower_id = ? AND following_id = u.id)
           AND EXISTS (SELECT 1 FROM follows WHERE follower_id = u.id AND following_id = ?)
         ORDER BY u.username`,
        [userId, userId]
      );
      res.json({ success: true, friends: rows });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 判断两个人是否互相关注
  app.get('/api/friends/status/:userId', isLogin, async (req, res) => {
    try {
      const me = req.session.user.id;
      const other = parseInt(req.params.userId, 10);
      const [rows] = await pool.query(
        'SELECT COUNT(*) as cnt FROM follows f1 JOIN follows f2 ON f1.follower_id = ? AND f1.following_id = ? AND f2.follower_id = ? AND f2.following_id = ?',
        [me, other, other, me]
      );
      res.json({ success: true, isFriend: rows[0].cnt > 0 });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 处理好友请求
  app.post('/api/friends/:action/:id', isLogin, async (req, res) => {
    try {
      const action = String(req.params.action || '').toLowerCase();
      const targetUserId = parseInt(req.params.id, 10);

      if (!['accept', 'reject'].includes(action)) {
        return res.status(400).json({ success: false, message: '请求类型无效' });
      }
      if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
        return res.status(400).json({ success: false, message: '用户 ID 无效' });
      }
      if (targetUserId === req.session.user.id) {
        return res.status(400).json({ success: false, message: '不能对自己执行此操作' });
      }

      const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [targetUserId]);
      if (!users || users.length === 0) {
        return res.status(404).json({ success: false, message: '用户不存在' });
      }

      if (action === 'accept') {
        await pool.query('INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)', [req.session.user.id, targetUserId]);
        await pool.query('INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)', [targetUserId, req.session.user.id]);
      }

      res.json({
        success: true,
        message: action === 'accept' ? '已恢复为互相关注' : '已拒绝好友请求'
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get('/friends', isLogin, async (req, res) => {
    try {
      const userId = req.session.user.id;
      const [friends] = await pool.query(
        `SELECT u.id, u.username, u.nickname, u.avatar, u.level, u.bio
         FROM users u
         WHERE EXISTS (SELECT 1 FROM follows WHERE follower_id = ? AND following_id = u.id)
           AND EXISTS (SELECT 1 FROM follows WHERE follower_id = u.id AND following_id = ?)
         ORDER BY u.username`,
        [userId, userId]
      );
      res.render('friends', { title: '我的好友', friends });
    } catch (err) {
      res.status(500).render('error', { message: '获取好友列表失败' });
    }
  });

  console.log('👥 好友系统模块已加载');
};
