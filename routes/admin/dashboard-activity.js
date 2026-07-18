async function loadAdminDashboardActivity(pool) {
  const [recentPosts, recentUsers] = await Promise.all([
    pool.query(
      `SELECT p.*, u.username, u.nickname, c.name AS category_name
       FROM posts p
       LEFT JOIN users u ON p.user_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       ORDER BY p.created_at DESC LIMIT 10`
    ),
    pool.query('SELECT * FROM users ORDER BY created_at DESC LIMIT 10')
  ]);

  return {
    recentPosts: recentPosts[0] || [],
    recentUsers: recentUsers[0] || []
  };
}

module.exports = {
  loadAdminDashboardActivity
};
