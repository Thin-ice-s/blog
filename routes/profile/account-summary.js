async function loadProfileAccountSummary(pool, userId) {
  const [users] = await pool.query(
    'SELECT id, username, email, phone, nickname, avatar, bio, location, role, level, exp, created_at, privacy_settings, security_question FROM users WHERE id = ?',
    [userId]
  );

  if (!users || users.length === 0) {
    return { notFound: true };
  }

  const [posts] = await pool.query('SELECT COUNT(*) as count FROM posts WHERE user_id = ?', [userId]);
  const [followers] = await pool.query('SELECT COUNT(*) as count FROM follows WHERE following_id = ?', [userId]);
  const [following] = await pool.query('SELECT COUNT(*) as count FROM follows WHERE follower_id = ?', [userId]);

  const profileUser = users[0];
  const currentLevel = Number(profileUser.level || 1);
  const currentExp = Number(profileUser.exp || 0);
  const nextLevelExp = currentLevel * 100;
  const currentLevelStartExp = Math.max(0, (currentLevel - 1) * 100);
  const expProgress = Math.max(0, Math.min(100, currentExp - currentLevelStartExp));
  const expProgressPercent = Math.max(0, Math.min(100, Math.floor((expProgress / 100) * 100)));
  const expToNextLevel = Math.max(0, nextLevelExp - currentExp);

  return {
    profileUser,
    postCount: posts[0].count,
    followerCount: followers[0].count,
    followingCount: following[0].count,
    currentLevel,
    currentExp,
    nextLevelExp,
    currentLevelStartExp,
    expProgress,
    expProgressPercent,
    expToNextLevel
  };
}

module.exports = {
  loadProfileAccountSummary
};
