// @提及模块：@username 通知 + 实时用户建议 + 自动补全

module.exports.init = function initMentionModule(app, pool, helpers) {
  // ===== 处理评论中的 @ 提及 =====
  async function processMentions({ commentId, postId, userId, content, req }) {
    try {
      const mentionRegex = /@(\w+)/g;
      const mentions = [];
      let match;
      while ((match = mentionRegex.exec(content)) !== null) {
        if (!mentions.includes(match[1])) {
          mentions.push(match[1]);
        }
      }

      if (mentions.length === 0) return;

      const db = req && req.pool ? req.pool : pool;
      const placeholders = mentions.map(() => '?').join(',');
      const [users] = await db.query(
        `SELECT id, username, nickname FROM users WHERE username IN (${placeholders}) AND status = 'active'`,
        mentions
      );

      const mentioned = users.filter(u => u.id !== userId);
      if (mentioned.length === 0) return;

      for (const user of mentioned) {
        await db.query(
          'INSERT INTO notifications (user_id, type, content, related_id, is_read) VALUES (?, ?, ?, ?, 0)',
          [
            user.id,
            'mention',
            `${req && req.session && req.session.user ? (req.session.user.nickname || req.session.user.username) : '匿名用户'} 提到了你`,
            postId
          ]
        );
      }
    } catch (err) {
      console.error('@提及处理失败:', err.message);
    }
  }

  // 注册评论创建 hook
  helpers.registerHook('onCommentCreated', processMentions);

  // ===== 用户建议 API：用于 @ 提及全局搜索 =====
  app.get('/api/users/suggest', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || q.length < 1) return res.json({ success: true, users: [] });

      const query = String(q).trim();
      const like = `%${query}%`;
      const exactId = parseInt(query, 10);
      const numericId = Number.isInteger(exactId) && exactId > 0 ? exactId : 0;

      const [users] = await pool.query(
        `SELECT id, username, nickname, avatar, level, email
         FROM users
         WHERE status = 'active'
           AND (
             CAST(id AS CHAR) LIKE ?
             OR username LIKE ?
             OR nickname LIKE ?
             OR email LIKE ?
             OR (? > 0 AND id = ?)
           )
         ORDER BY
           CASE WHEN id = ? THEN 0 ELSE 1 END,
           CASE WHEN username = ? THEN 0 ELSE 1 END,
           CASE WHEN nickname = ? THEN 0 ELSE 1 END,
           id DESC
         LIMIT 10`,
        [like, like, like, like, numericId, numericId, numericId, query, query]
      );
      res.json({ success: true, users });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // 注册 @ 提及自动补全脚本
  helpers.addScript('/js/mention-suggest.js');

  console.log('@提及模块已加载（含通知处理 + 自动补全）');
};
