function buildPublicProfileBaseState(profileUser, privacy, viewer) {
  const viewerId = viewer ? Number(viewer.id) : null;
  const isOwnProfile = viewerId && viewerId === Number(profileUser.id);
  const isAdminViewer = Boolean(viewer && viewer.role === 'admin');
  const canRevealSensitive = isOwnProfile || isAdminViewer;

  return {
    id: profileUser.id,
    username: profileUser.username,
    nickname: profileUser.nickname,
    avatar: profileUser.avatar,
    bio: profileUser.bio || '',
    location: profileUser.location || '',
    role: profileUser.role || 'user',
    level: Number(profileUser.level || 1),
    exp: Number(profileUser.exp || 0),
    created_at: profileUser.created_at,
    is_vip: Boolean(profileUser.is_vip),
    vip_expires_at: profileUser.vip_expires_at,
    bioVisible: canRevealSensitive || !privacy.hideBio,
    locationVisible: canRevealSensitive || !privacy.hideLocation,
    levelVisible: canRevealSensitive || !privacy.hideLevel,
    publicBio: canRevealSensitive || !privacy.hideBio ? (profileUser.bio || '') : '',
    publicLocation: canRevealSensitive || !privacy.hideLocation ? (profileUser.location || '') : '',
    publicLevel: canRevealSensitive || !privacy.hideLevel ? Number(profileUser.level || 1) : null
  };
}

module.exports = {
  buildPublicProfileBaseState
};
