async function loadPostDetailRandomPosts(pool, postId) {
  const randomPostsQuery = "SELECT p.id, p.title, p.views, p.likes, u.username, u.nickname, u.avatar FROM posts p LEFT JOIN users u ON p.user_id = u.id WHERE p.status = 'published' AND p.review_status = 'approved' AND p.id != ? ORDER BY RAND() LIMIT 5";
  const [randomPostsResult] = await pool.query(randomPostsQuery, [postId]);
  return randomPostsResult || [];
}

module.exports = {
  loadPostDetailRandomPosts
};
