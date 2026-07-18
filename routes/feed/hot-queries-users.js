async function loadHotRecommendedUsers(pool) {
  const [recommendedUsers] = await pool.query(
    "SELECT id, username, nickname, avatar, level, bio FROM users WHERE status = 'active' ORDER BY level DESC LIMIT 5"
  );
  return recommendedUsers || [];
}

module.exports = {
  loadHotRecommendedUsers
};
