async function loadPostDetailRecommendedUsers(pool) {
  const recommendedUsersQuery = "SELECT id, username, nickname, avatar, bio, level FROM users WHERE status = 'active' AND role != 'admin' ORDER BY level DESC, id ASC LIMIT 5";
  const [recommendedUsersResult] = await pool.query(recommendedUsersQuery);
  return recommendedUsersResult || [];
}

module.exports = {
  loadPostDetailRecommendedUsers
};
