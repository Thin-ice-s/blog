function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getDisplayName(user = {}) {
  return String(user.nickname || user.username || '匿名用户');
}

function normalizeTipAmount(value) {
  const amount = Number.parseInt(value, 10);
  if (!Number.isInteger(amount) || amount < 1) return 0;
  return Math.min(amount, 1000);
}

function calculateLevelFromExp(exp, calculateLevel) {
  if (typeof calculateLevel === 'function') {
    return calculateLevel(exp);
  }
  return Math.floor(Math.max(0, Number(exp) || 0) / 100) + 1;
}

module.exports.init = function initTipModule(app, pool, helpers = {}) {
  const isLogin = typeof helpers.isLogin === 'function'
    ? helpers.isLogin
    : (req, res, next) => {
        if (req.session && req.session.user) return next();
        return res.redirect('/login');
      };
  const calculateLevel = typeof helpers.calculateLevel === 'function'
    ? helpers.calculateLevel
    : null;
  const registerSidebarWidget = typeof helpers.registerSidebarWidget === 'function'
    ? helpers.registerSidebarWidget
    : null;

  app.post('/api/tip', isLogin, async (req, res) => {
    const senderId = Number(req.session?.user?.id || 0);
    const postId = Number.parseInt(req.body?.postId, 10);
    const amount = normalizeTipAmount(req.body?.amount);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ success: false, message: '帖子 ID 无效' });
    }
    if (amount < 1) {
      return res.status(400).json({ success: false, message: '打赏金额无效，单次最高 1000 经验' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [postRows] = await connection.query(
        'SELECT id, user_id, title FROM posts WHERE id = ? LIMIT 1 FOR UPDATE',
        [postId]
      );
      if (!postRows || postRows.length === 0) {
        await connection.rollback();
        return res.status(404).json({ success: false, message: '帖子不存在' });
      }

      const receiverId = Number(postRows[0].user_id || 0);
      if (receiverId === senderId) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: '不能给自己打赏' });
      }

      const [userRows] = await connection.query(
        'SELECT id, exp, level, nickname, username FROM users WHERE id IN (?, ?) FOR UPDATE',
        [senderId, receiverId]
      );
      const userMap = new Map((userRows || []).map((user) => [Number(user.id), user]));
      const sender = userMap.get(senderId);
      const receiver = userMap.get(receiverId);

      if (!sender || !receiver) {
        await connection.rollback();
        return res.status(404).json({ success: false, message: '用户不存在' });
      }

      const senderExp = Number(sender.exp || 0);
      if (senderExp < amount) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `经验不足，当前经验为 ${senderExp}`
        });
      }

      const senderExpAfter = senderExp - amount;
      const receiverExpAfter = Number(receiver.exp || 0) + amount;
      const senderLevelAfter = calculateLevelFromExp(senderExpAfter, calculateLevel);
      const receiverLevelAfter = calculateLevelFromExp(receiverExpAfter, calculateLevel);
      const tipReason = `打赏帖子 #${postId}`;

      await connection.query(
        'UPDATE users SET exp = ?, level = ? WHERE id = ?',
        [senderExpAfter, senderLevelAfter, senderId]
      );
      await connection.query(
        'UPDATE users SET exp = ?, level = ? WHERE id = ?',
        [receiverExpAfter, receiverLevelAfter, receiverId]
      );
      await connection.query(
        'INSERT INTO tips (sender_id, receiver_id, post_id, exp_amount) VALUES (?, ?, ?, ?)',
        [senderId, receiverId, postId, amount]
      );
      await connection.query(
        'INSERT INTO exp_logs (user_id, action, exp_change, description) VALUES (?, ?, ?, ?)',
        [senderId, 'tip_sent', -amount, tipReason]
      );
      await connection.query(
        'INSERT INTO exp_logs (user_id, action, exp_change, description) VALUES (?, ?, ?, ?)',
        [receiverId, 'tip_received', amount, `收到帖子 #${postId} 的打赏`]
      );
      await connection.query(
        'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
        [
          receiverId,
          'tip',
          `${getDisplayName(req.session.user || {})} 给你打赏了 ${amount} 经验`,
          postId
        ]
      );

      await connection.commit();
      return res.json({
        success: true,
        message: `打赏成功，已打赏 ${amount} 经验`
      });
    } catch (err) {
      try {
        await connection.rollback();
      } catch (_) {}
      return res.status(500).json({ success: false, message: err.message || '打赏失败' });
    } finally {
      connection.release();
    }
  });

  app.get('/api/tip/leaderboard', async (req, res) => {
    try {
      const [topTippers] = await pool.query(
        `SELECT t.sender_id AS user_id, u.username, u.nickname, u.avatar, SUM(t.exp_amount) AS total
         FROM tips t
         JOIN users u ON t.sender_id = u.id
         GROUP BY t.sender_id, u.username, u.nickname, u.avatar
         ORDER BY total DESC
         LIMIT 10`
      );
      const [topEarners] = await pool.query(
        `SELECT t.receiver_id AS user_id, u.username, u.nickname, u.avatar, SUM(t.exp_amount) AS total
         FROM tips t
         JOIN users u ON t.receiver_id = u.id
         GROUP BY t.receiver_id, u.username, u.nickname, u.avatar
         ORDER BY total DESC
         LIMIT 10`
      );

      res.json({ success: true, tippers: topTippers || [], earners: topEarners || [] });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '打赏排行榜获取失败' });
    }
  });

  app.get('/api/tip/history', async (req, res) => {
    try {
      const postId = Number.parseInt(req.query.postId || req.query.post_id, 10);
      if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ success: false, message: '帖子 ID 无效' });
      }

      const [summaryRows] = await pool.query(
        'SELECT COUNT(*) AS totalEntries, COALESCE(SUM(exp_amount), 0) AS totalAmount FROM tips WHERE post_id = ?',
        [postId]
      );
      const [tips] = await pool.query(
        `SELECT t.sender_id AS user_id, u.username, u.nickname, u.avatar,
                COUNT(*) AS tipCount, SUM(t.exp_amount) AS totalAmount, MAX(t.created_at) AS latestAt
         FROM tips t
         LEFT JOIN users u ON t.sender_id = u.id
         WHERE t.post_id = ?
         GROUP BY t.sender_id, u.username, u.nickname, u.avatar
         ORDER BY totalAmount DESC, latestAt DESC`,
        [postId]
      );

      res.json({
        success: true,
        postId,
        totalEntries: Number(summaryRows?.[0]?.totalEntries || 0),
        totalAmount: Number(summaryRows?.[0]?.totalAmount || 0),
        tips: tips || []
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || '打赏记录获取失败' });
    }
  });

  if (registerSidebarWidget) {
    registerSidebarWidget({
      placement: 'right',
      weight: 30,
      title: '💰 打赏榜',
      render: async () => {
        try {
          const [tippers] = await pool.query(
            `SELECT t.sender_id, u.username, u.nickname, SUM(t.exp_amount) AS total
             FROM tips t
             JOIN users u ON t.sender_id = u.id
             GROUP BY t.sender_id, u.username, u.nickname
             ORDER BY total DESC
             LIMIT 5`
          );

          if (!tippers || tippers.length === 0) {
            return '';
          }

          const items = tippers
            .map((tipper, index) => {
              const name = escapeHtml(getDisplayName(tipper));
              const total = Number(tipper.total || 0);
              return `<div class="sidebar-item" style="flex-direction:column;"><span style="font-weight:600;">${index + 1}. ${name}</span><span class="sidebar-item-meta">累计 ${total} 经验</span></div>`;
            })
            .join('');

          return `<div class="sidebar-card"><h4>💰 打赏榜</h4>${items}</div>`;
        } catch (err) {
          return '';
        }
      }
    });
  }

  console.log('[tip] module loaded');
};
