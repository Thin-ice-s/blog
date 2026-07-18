async function loadCategoryOverviewFeedUsers(pool, context, cacheKey) {
  return context.getCachedFragment(
    cacheKey('recommended-users'),
    60000,
    async () => {
      const [recommendedUserRows] = await pool.query(
        "SELECT id, username, nickname, avatar, bio, level FROM users WHERE status = 'active' AND role != 'admin' ORDER BY level DESC, id DESC LIMIT 20"
      );
      return context.shuffleArray(recommendedUserRows).slice(0, 5);
    }
  );
}

module.exports = {
  loadCategoryOverviewFeedUsers
};
