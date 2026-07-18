async function loadWalletPageData(pool, req, loadSettings) {
  const settings = loadSettings();
  const commerce = settings.commerce || {};

  // .env 锁定管理员不在数据库中，使用 session 信息
  if (req.session.user.adminFromEnv || Number(req.session.user.id) === 0) {
    return {
      user: {
        id: 0,
        username: req.session.user.username || 'admin',
        nickname: req.session.user.nickname || '管理员',
        avatar: req.session.user.avatar || null,
        balance_points: 0,
        is_vip: false,
        vip_expires_at: null,
        role: 'admin'
      },
      settings,
      commerce
    };
  }

  const [rows] = await pool.query(
    'SELECT id, username, nickname, avatar, balance_points, is_vip, vip_expires_at, role FROM users WHERE id = ? LIMIT 1',
    [req.session.user.id]
  );

  if (!rows || rows.length === 0) {
    return { notFound: true };
  }

  return {
    user: rows[0],
    settings,
    commerce
  };
}

module.exports = {
  loadWalletPageData
};
