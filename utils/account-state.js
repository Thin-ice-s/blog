function createAccountStateHelpers({
  pool,
  notifyUsersById,
  notifyAdmins,
  addExp,
  getConfiguredExpReward,
  clearSearchCache
} = {}) {
  function cleanupPostAssociations(db, postId) {
    const queryTarget = db && typeof db.query === 'function' ? db : pool;
    if (!queryTarget) return Promise.resolve();

    return Promise.resolve()
      .then(() => queryTarget.query('DELETE FROM comments WHERE post_id = ?', [postId]))
      .then(() => queryTarget.query('DELETE FROM post_likes WHERE post_id = ?', [postId]))
      .then(() => queryTarget.query('DELETE FROM favorites WHERE post_id = ?', [postId]))
      .then(() => queryTarget.query('DELETE FROM tips WHERE post_id = ?', [postId]))
      .then(() => queryTarget.query('DELETE FROM post_votes WHERE post_id = ?', [postId]));
  }

  function isAccountAccessExempt(req) {
    const pathValue = String(req.path || '');
    return [
      '/login',
      '/logout',
      '/register',
      '/forgot-password',
      '/account-recovery',
      '/api/login',
      '/api/register',
      '/api/send-verify-code',
    ].some(prefix => pathValue === prefix || pathValue.startsWith(`${prefix}/`));
  }

  function buildBlackroomMessage(ban) {
    if (!ban) {
      return '账号当前处于封禁状态，请联系管理员处理。';
    }

    const reason = String(ban.reason || '').trim();
    if (Number(ban.is_permanent) === 1 || !ban.expires_at) {
      return reason
        ? `账号当前处于永久封禁状态，原因：${reason}。请联系管理员处理。`
        : '账号当前处于永久封禁状态，请联系管理员处理。';
    }

    const untilText = new Date(ban.expires_at).toLocaleString('zh-CN');
    return reason
      ? `账号当前处于封禁状态，解封时间：${untilText}，原因：${reason}。请联系管理员处理。`
      : `账号当前处于封禁状态，解封时间：${untilText}。请联系管理员处理。`;
  }

  async function getAccountRestrictionState(userId, { autoReleaseExpiredBan = true } = {}) {
    const safeUserId = Number(userId);
    if (!Number.isFinite(safeUserId) || safeUserId < 0) {
      return { exists: false, blocked: true, code: 'INVALID_USER', message: '用户 ID 无效' };
    }
    // .env 锁定管理员（id=0）视为有效用户，跳过封禁检查
    if (safeUserId === 0) {
      return { exists: true, blocked: false, user: { id: 0, role: 'admin', status: 'active' } };
    }

    const queryTarget = pool;
    if (!queryTarget) {
      return { exists: false, blocked: true, code: 'DB_UNAVAILABLE', message: '数据库不可用' };
    }

    const [users] = await queryTarget.query(
      `SELECT id, username, nickname, role, status, login_disabled_reason, login_disabled_at, login_disabled_by
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [safeUserId]
    );

    if (users.length === 0) {
      return { exists: false, blocked: true, code: 'USER_DELETED', message: '账号不存在或已被删除' };
    }

    const user = users[0];

    if (user.role === 'admin') {
      return { exists: true, user, blocked: false };
    }

    const [bans] = await queryTarget.query(
      `SELECT id, reason, expires_at, is_active, is_permanent, banned_by, created_at
       FROM bans
       WHERE user_id = ? AND is_active = 1
       ORDER BY is_permanent DESC, created_at DESC
       LIMIT 1`,
      [safeUserId]
    );

    let activeBan = bans[0] || null;

    if (activeBan && autoReleaseExpiredBan && Number(activeBan.is_permanent) !== 1 && activeBan.expires_at) {
      const expireTime = new Date(activeBan.expires_at).getTime();
      if (Number.isFinite(expireTime) && expireTime <= Date.now()) {
        await queryTarget.query(
          'UPDATE bans SET is_active = 0, ended_at = NOW() WHERE id = ?',
          [activeBan.id]
        );
        await queryTarget.query(
          "UPDATE users SET status = 'active' WHERE id = ? AND status = 'banned'",
          [safeUserId]
        );
        if (typeof notifyUsersById === 'function') {
          await notifyUsersById(
            queryTarget,
            safeUserId,
            'system',
            `你的封禁已在 ${new Date(activeBan.expires_at).toLocaleString('zh-CN')} 到期，账号已自动恢复正常。`,
            null
          );
        }
        activeBan = null;
        user.status = 'active';
      }
    }

    if (user.status === 'inactive') {
      return {
        exists: true,
        user,
        blocked: true,
        code: 'LOGIN_DISABLED',
        message: user.login_disabled_reason
          ? `账号当前被禁用，原因：${user.login_disabled_reason}。请联系管理员处理。`
          : '账号当前被禁用，请联系管理员处理。',
      };
    }

    if (user.status === 'banned' || activeBan) {
      return {
        exists: true,
        user,
        blocked: true,
        code: 'BLACKROOM',
        message: buildBlackroomMessage(activeBan),
        activeBan,
      };
    }

    return { exists: true, user, blocked: false, activeBan: null };
  }

  async function cleanupUserAssociations(db, userId) {
    const queryTarget = db && typeof db.query === 'function' ? db : pool;
    const safeUserId = Number(userId);
    if (!queryTarget || !Number.isFinite(safeUserId) || safeUserId <= 0) {
      return;
    }

    const [posts] = await queryTarget.query('SELECT id FROM posts WHERE user_id = ?', [safeUserId]);
    const postIds = (posts || []).map(post => Number(post.id)).filter(id => Number.isFinite(id) && id > 0);

    for (const post of posts || []) {
      await cleanupPostAssociations(queryTarget, post.id);
    }

    if (postIds.length > 0) {
      const placeholders = postIds.map(() => '?').join(',');
      await queryTarget.query('DELETE FROM post_reports WHERE post_id IN (' + placeholders + ')', postIds);
      await queryTarget.query('DELETE FROM post_reports WHERE reporter_id = ?', [safeUserId]);
      await queryTarget.query('DELETE FROM post_purchases WHERE post_id IN (' + placeholders + ')', postIds);
      await queryTarget.query('DELETE FROM post_votes WHERE post_id IN (' + placeholders + ')', postIds);
    }

    await queryTarget.query('DELETE FROM posts WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM comments WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM post_likes WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM favorites WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM post_votes WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM messages WHERE from_user_id = ? OR to_user_id = ?', [safeUserId, safeUserId]);
    await queryTarget.query('DELETE FROM notifications WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM follows WHERE follower_id = ? OR following_id = ?', [safeUserId, safeUserId]);
    await queryTarget.query('DELETE FROM force_follows WHERE follower_id = ? OR following_id = ?', [safeUserId, safeUserId]);
    await queryTarget.query('DELETE FROM exp_logs WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM balance_point_logs WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM user_permissions WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM category_access_grants WHERE user_id = ? OR granted_by = ?', [safeUserId, safeUserId]);
    await queryTarget.query('DELETE FROM vip_orders WHERE user_id = ? OR granted_by = ?', [safeUserId, safeUserId]);
    await queryTarget.query('DELETE FROM recharge_orders WHERE user_id = ? OR created_by = ?', [safeUserId, safeUserId]);
    await queryTarget.query('DELETE FROM post_purchases WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM promo_requests WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM redemption_logs WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM redemption_gifts WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM tips WHERE user_id = ?', [safeUserId]);
    await queryTarget.query('DELETE FROM bans WHERE user_id = ?', [safeUserId]);
  }

  async function sweepExpiredPostReviews() {
    if (!pool) {
      return 0;
    }

    const [expiredPosts] = await pool.query(
      `SELECT p.id, p.user_id, p.title, p.exp_awarded, u.nickname, u.username
       FROM posts p
       LEFT JOIN users u ON p.user_id = u.id
       WHERE p.review_status = 'pending'
         AND p.review_deadline IS NOT NULL
         AND p.review_deadline <= NOW()`
    );

    if (!expiredPosts || expiredPosts.length === 0) {
      return 0;
    }

    for (const post of expiredPosts) {
      await pool.query(
        `UPDATE posts
         SET review_status = 'approved',
             review_reason = NULL,
             reviewed_at = NOW(),
             reviewed_by = NULL,
             review_deadline = NULL
         WHERE id = ?`,
        [post.id]
      );

      if (typeof addExp === 'function' && !post.exp_awarded) {
        await addExp(
          post.user_id,
          'create_post',
          typeof getConfiguredExpReward === 'function' ? getConfiguredExpReward('create_post', 20) : 20,
          '帖子审核超时，系统自动通过'
        );
        await pool.query('UPDATE posts SET exp_awarded = 1 WHERE id = ?', [post.id]);
      }

      if (typeof pool.query === 'function') {
        await pool.query(
          'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
          [post.user_id, 'post_approved', `你的帖子《${post.title}》已通过审核`, post.id]
        );
      }

      if (typeof notifyAdmins === 'function') {
        await notifyAdmins(
          pool,
          'post_auto_approved',
          `帖子《${post.title}》已在审核超时后自动通过`,
          post.id
        );
      }
    }

    if (expiredPosts.length > 0 && typeof clearSearchCache === 'function') {
      clearSearchCache();
    }

    return expiredPosts.length;
  }

  async function sweepExpiredVipMemberships() {
    if (!pool) {
      return 0;
    }

    const [expiredUsers] = await pool.query(
      `SELECT id, username, nickname, vip_expires_at
       FROM users
       WHERE role != 'admin'
         AND is_vip = 1
         AND vip_expires_at IS NOT NULL
         AND vip_expires_at <= NOW()`
    );

    if (!expiredUsers || expiredUsers.length === 0) {
      return 0;
    }

    for (const user of expiredUsers) {
      await pool.query(
        'UPDATE users SET is_vip = 0 WHERE id = ?',
        [user.id]
      );
      await pool.query(
        'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
        [
          user.id,
          'vip_expired',
          `你的 VIP 已于 ${new Date(user.vip_expires_at).toLocaleString('zh-CN')} 到期，请及时续费`,
          null
        ]
      );
    }

    return expiredUsers.length;
  }

  return {
    cleanupPostAssociations,
    isAccountAccessExempt,
    buildBlackroomMessage,
    getAccountRestrictionState,
    cleanupUserAssociations,
    sweepExpiredPostReviews,
    sweepExpiredVipMemberships,
  };
}

module.exports = {
  createAccountStateHelpers,
};
