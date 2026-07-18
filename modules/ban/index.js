// 封禁系统模块

function isPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function buildBanMessage(ban) {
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

module.exports.init = function initBanModule(app, pool, helpers) {
  const { isAdmin } = helpers;
  const getAccountRestrictionState = typeof helpers.getAccountRestrictionState === 'function'
    ? helpers.getAccountRestrictionState
    : null;
  const isAccountAccessExempt = typeof helpers.isAccountAccessExempt === 'function'
    ? helpers.isAccountAccessExempt
    : (req) => {
        const pathname = String(req.path || '');
        return ['/login', '/logout', '/register', '/forgot-password', '/account-recovery', '/api/login', '/api/register', '/api/send-verify-code']
          .some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`));
      };
  const notifyUsersById = typeof helpers.notifyUsersById === 'function'
    ? helpers.notifyUsersById
    : async (db, userIds, type, content, relatedId = null) => {
        const ids = Array.from(new Set((Array.isArray(userIds) ? userIds : [userIds])
          .map(id => Number(id))
          .filter(id => Number.isFinite(id) && id > 0)));
        if (ids.length === 0) return 0;
        const queryTarget = db && typeof db.query === 'function' ? db : pool;
        const values = ids.map(userId => [userId, type, content, relatedId]);
        await queryTarget.query(
          'INSERT INTO notifications (user_id, type, content, related_id) VALUES ?',
          [values]
        );
        return ids.length;
      };

  helpers.registerAdminNavItem({ label: '封禁管理', url: '/admin/bans', icon: '🚫' });

  async function sweepExpiredBans() {
    const [expiredBans] = await pool.query(
      `SELECT b.id, b.user_id, b.reason, b.expires_at, u.status, u.username, u.nickname
       FROM bans b
       JOIN users u ON u.id = b.user_id
       WHERE b.is_active = 1
         AND b.is_permanent = 0
         AND b.expires_at IS NOT NULL
         AND b.expires_at <= NOW()`
    );

    if (!Array.isArray(expiredBans) || expiredBans.length === 0) {
      return 0;
    }

    for (const ban of expiredBans) {
      await pool.query(
        'UPDATE bans SET is_active = 0, ended_at = NOW() WHERE id = ?',
        [ban.id]
      );
      if (ban.status === 'banned') {
        await pool.query(
          "UPDATE users SET status = 'active' WHERE id = ? AND status = 'banned'",
          [ban.user_id]
        );
      }
      await notifyUsersById(
        pool,
        ban.user_id,
        'system',
        `你的封禁已于 ${new Date(ban.expires_at).toLocaleString('zh-CN')} 到期，账号已自动恢复正常。`,
        null
      );
    }

    return expiredBans.length;
  }

  async function applyBan({ userId, reason, durationHours, bannedBy }) {
    const safeUserId = Number(userId);
    if (!Number.isFinite(safeUserId) || safeUserId <= 0) {
      throw new Error('用户 ID 无效');
    }

    const [targetRows] = await pool.query(
      'SELECT id, role, username, nickname FROM users WHERE id = ? LIMIT 1',
      [safeUserId]
    );
    if (targetRows.length === 0) {
      throw new Error('用户不存在');
    }
    if (targetRows[0].role === 'admin') {
      const err = new Error('管理员账号不能封禁');
      err.code = 'ADMIN_LOCKED';
      throw err;
    }

    const normalizedReason = String(reason || '违规行为').trim();
    const durationValue = Number(durationHours);
    const isPermanent = !Number.isFinite(durationValue) || durationValue <= 0;
    const expiresAt = isPermanent ? null : new Date(Date.now() + durationValue * 3600000);

    await pool.query('UPDATE bans SET is_active = 0, ended_at = NOW() WHERE user_id = ? AND is_active = 1', [safeUserId]);
    await pool.query(
      'INSERT INTO bans (user_id, reason, expires_at, is_active, is_permanent, banned_by) VALUES (?, ?, ?, 1, ?, ?)',
      [safeUserId, normalizedReason, expiresAt, isPermanent ? 1 : 0, bannedBy || null]
    );
    await pool.query(
      "UPDATE users SET status = 'banned' WHERE id = ?",
      [safeUserId]
    );

    await notifyUsersById(
      pool,
      safeUserId,
      'system',
      isPermanent
        ? `你的账号已被永久封禁，原因：${normalizedReason}。请联系管理员处理。`
        : `你的账号已被封禁，解封时间：${new Date(expiresAt).toLocaleString('zh-CN')}，原因：${normalizedReason}。请联系管理员处理。`,
      null
    );

    return {
      expiresAt,
      isPermanent,
      reason: normalizedReason,
    };
  }

  async function clearBan(userId, actorId) {
    const safeUserId = Number(userId);
    if (!Number.isFinite(safeUserId) || safeUserId <= 0) {
      throw new Error('用户 ID 无效');
    }

    await pool.query(
      'UPDATE bans SET is_active = 0, ended_at = NOW() WHERE user_id = ? AND is_active = 1',
      [safeUserId]
    );

    const [currentUsers] = await pool.query('SELECT status FROM users WHERE id = ? LIMIT 1', [safeUserId]);
    if (currentUsers.length > 0 && currentUsers[0].status === 'banned') {
      await pool.query(
        "UPDATE users SET status = 'active' WHERE id = ? AND status = 'banned'",
        [safeUserId]
      );
    }

    await notifyUsersById(
      pool,
      safeUserId,
      'system',
      actorId
        ? '你的封禁已被管理员解除，账号已恢复正常。'
        : '你的封禁已解除，账号已恢复正常。',
      null
    );
  }

  function sendBlockedResponse(req, res, message) {
    if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api/')) {
      return res.status(403).json({ success: false, message });
    }
    return res.status(403).render('error', { message });
  }

  // 全站账号状态拦截：封禁或禁用用户无法继续访问业务页面
  app.use(async (req, res, next) => {
    if (!req.session || !req.session.user || isAccountAccessExempt(req)) {
      return next();
    }

    try {
      if (getAccountRestrictionState) {
        const state = await getAccountRestrictionState(req.session.user.id);
        if (state && state.user) {
          req.session.user = {
            ...req.session.user,
            ...state.user,
          };
        }

        if (state && state.blocked) {
          return sendBlockedResponse(req, res, state.message || '账号当前不可用，请联系管理员处理。');
        }

        // .env 锁定管理员（id=0）跳过后续数据库查询
        if (req.session.user.adminFromEnv || Number(req.session.user.id) === 0) {
          return next();
        }
      } else {
        const [users] = await pool.query(
          `SELECT id, username, nickname, role, status, login_disabled_reason
           FROM users
           WHERE id = ?
           LIMIT 1`,
          [req.session.user.id]
        );

        if (users.length === 0) {
          return sendBlockedResponse(req, res, '账号不存在或已被删除。');
        }

        const currentUser = users[0];
        req.session.user = { ...req.session.user, ...currentUser };

        if (currentUser.status === 'inactive') {
          return sendBlockedResponse(
            req,
            res,
            currentUser.login_disabled_reason
              ? `账号当前被禁用，原因：${currentUser.login_disabled_reason}。请联系管理员处理。`
              : '账号当前被禁用，请联系管理员处理。'
          );
        }

        const [banRows] = await pool.query(
          `SELECT id, reason, expires_at, is_permanent
           FROM bans
           WHERE user_id = ? AND is_active = 1
           ORDER BY is_permanent DESC, created_at DESC
           LIMIT 1`,
          [req.session.user.id]
        );
        if (banRows.length > 0) {
          return sendBlockedResponse(req, res, buildBanMessage(banRows[0]));
        }
      }
    } catch (err) {
      console.error('账号状态检查失败:', err.message);
    }

    next();
  });

  // 管理员封禁账号
  app.post('/api/admin/ban/:userId', isAdmin, async (req, res) => {
    try {
      const result = await applyBan({
        userId: req.params.userId,
        reason: req.body && req.body.reason,
        durationHours: req.body && req.body.duration,
        bannedBy: req.session.user.id,
      });

      res.json({
        success: true,
        message: result.isPermanent
          ? '账号已永久封禁'
          : `账号已封禁，解封时间：${new Date(result.expiresAt).toLocaleString('zh-CN')}`,
        expires_at: result.expiresAt,
        is_permanent: result.isPermanent,
      });
    } catch (err) {
      if (err.code === 'ADMIN_LOCKED') {
        return res.json({ success: false, code: 'ADMIN_LOCKED', message: err.message });
      }
      console.error('封禁用户失败:', err.message);
      res.status(500).json({ success: false, message: err.message || '封禁失败' });
    }
  });

  app.post('/api/admin/unban/:userId', isAdmin, async (req, res) => {
    try {
      await clearBan(req.params.userId, req.session.user.id);
      res.json({ success: true, message: '已解除封禁' });
    } catch (err) {
      console.error('解除封禁失败:', err.message);
      res.status(500).json({ success: false, message: err.message || '解除失败' });
    }
  });

  // 旧接口保留
  app.post('/api/admin/ban-user/:id', isAdmin, async (req, res) => {
    try {
      const result = await applyBan({
        userId: req.params.id,
        reason: req.body && req.body.reason,
        durationHours: req.body && req.body.duration,
        bannedBy: req.session.user.id,
      });
      res.json({
        success: true,
        message: result.isPermanent
          ? '账号已永久封禁'
          : `账号已封禁，解封时间：${new Date(result.expiresAt).toLocaleString('zh-CN')}`,
      });
    } catch (err) {
      console.error('封禁用户失败:', err.message);
      res.status(500).json({ success: false, message: err.message || '封禁失败' });
    }
  });

  app.post('/api/admin/unban-user/:id', isAdmin, async (req, res) => {
    try {
      await clearBan(req.params.id, req.session.user.id);
      res.json({ success: true, message: '已解除封禁' });
    } catch (err) {
      console.error('解除封禁失败:', err.message);
      res.status(500).json({ success: false, message: err.message || '解除失败' });
    }
  });

  app.get('/api/admin/bans', isAdmin, async (req, res) => {
    try {
      const [activeBans] = await pool.query(
        `SELECT b.*, u.username, u.nickname, u.avatar, admin_u.username AS admin_name
         FROM bans b
         JOIN users u ON b.user_id = u.id
         LEFT JOIN users admin_u ON b.banned_by = admin_u.id
         WHERE b.is_active = 1
           AND (b.is_permanent = 1 OR b.expires_at > NOW())
         ORDER BY b.created_at DESC
         LIMIT 50`
      );
      const [history] = await pool.query(
        `SELECT b.*, u.username, u.nickname, u.avatar, admin_u.username AS admin_name
         FROM bans b
         JOIN users u ON b.user_id = u.id
         LEFT JOIN users admin_u ON b.banned_by = admin_u.id
         WHERE b.is_active = 0 OR (b.is_permanent = 0 AND b.expires_at <= NOW())
         ORDER BY b.created_at DESC
         LIMIT 50`
      );
      res.json({ success: true, bans: activeBans, history });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get('/admin/bans', isAdmin, async (req, res) => {
    try {
      const [activeBans] = await pool.query(
        `SELECT b.*, u.username, u.nickname, u.avatar, admin_u.username AS admin_name
         FROM bans b
         JOIN users u ON b.user_id = u.id
         LEFT JOIN users admin_u ON b.banned_by = admin_u.id
         WHERE b.is_active = 1
           AND (b.is_permanent = 1 OR b.expires_at > NOW())
         ORDER BY b.created_at DESC
         LIMIT 50`
      );
      const [history] = await pool.query(
        `SELECT b.*, u.username, u.nickname, u.avatar, admin_u.username AS admin_name
         FROM bans b
         JOIN users u ON b.user_id = u.id
         LEFT JOIN users admin_u ON b.banned_by = admin_u.id
         WHERE b.is_active = 0 OR (b.is_permanent = 0 AND b.expires_at <= NOW())
         ORDER BY b.created_at DESC
         LIMIT 50`
      );
      res.render('admin-ban', { title: '封禁管理', activeBans, history });
    } catch (err) {
      res.status(500).render('error', { message: '获取封禁数据失败' });
    }
  });

  sweepExpiredBans().catch(err => {
    console.error('自动解除封禁失败:', err.message);
  });

  const sweepTimer = setInterval(() => {
    sweepExpiredBans().catch(err => {
      console.error('自动解除封禁失败:', err.message);
    });
  }, 5 * 60 * 1000);
  if (typeof sweepTimer.unref === 'function') {
    sweepTimer.unref();
  }

  console.log('🚫 封禁模块已加载');
};
