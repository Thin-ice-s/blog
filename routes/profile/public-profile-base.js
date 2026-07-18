const { parsePrivacySettings } = require('./public-profile-base-privacy');
const { buildPublicProfileBaseState } = require('./public-profile-base-state');

async function loadPublicProfileBase(pool, targetId, viewer) {
  const [users] = await pool.query(
    'SELECT id, username, nickname, avatar, bio, location, role, level, exp, created_at, privacy_settings, is_vip, vip_expires_at FROM users WHERE id = ? LIMIT 1',
    [targetId]
  );

  if (!users || users.length === 0) {
    return { notFound: true };
  }

  const profileUser = users[0];
  const privacy = parsePrivacySettings(profileUser.privacy_settings);

  return {
    profileUser: buildPublicProfileBaseState(profileUser, privacy, viewer)
  };
}

module.exports = {
  parsePrivacySettings,
  loadPublicProfileBase
};
