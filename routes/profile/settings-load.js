async function loadSettingsUserInfo(pool, userId) {
  const [users] = await pool.query(
    'SELECT id, username, email, phone, nickname, avatar, bio, location, role, level, exp, created_at, privacy_settings, security_question, login_disabled_reason, login_disabled_at, login_disabled_by FROM users WHERE id = ?',
    [userId]
  );
  return users[0] || null;
}

async function loadSettingsProfileData(pool, userId) {
  const [users] = await pool.query(
    'SELECT username, email, phone, nickname, bio, location, avatar FROM users WHERE id = ?',
    [userId]
  );
  return users[0] || null;
}

module.exports = {
  loadSettingsUserInfo,
  loadSettingsProfileData
};
