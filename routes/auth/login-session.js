async function establishLoginSession(req, user, rememberLogin) {
  return new Promise((resolve) => {
    req.session.regenerate((regenErr) => {
      if (regenErr) {
        console.error('Session regenerate failed:', regenErr);
        return resolve({ ok: false, message: '登录失败，请重试' });
      }

      req.session.user = {
        adminFromEnv: user.adminFromEnv || false,
        id: user.id,
        username: user.username,
        accountId: user.username,
        email: user.email,
        nickname: user.nickname || user.username,
        avatar: user.avatar || null,
        role: user.role,
        status: user.status,
        is_vip: user.is_vip,
        vip_expires_at: user.vip_expires_at,
        level: user.level,
        exp: user.exp,
        balance_points: user.balance_points
      };

      req.session.cookie.maxAge = rememberLogin ? 7 * 24 * 60 * 60 * 1000 : null;

      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('Session save failed:', saveErr);
          return resolve({ ok: false, message: '登录失败，请重试' });
        }

        return resolve({ ok: true });
      });
    });
  });
}

module.exports = {
  establishLoginSession
};
