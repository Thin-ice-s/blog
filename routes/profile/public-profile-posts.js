async function loadPublicProfilePosts(pool, targetId) {
  const [postRows] = await pool.query(
    `SELECT p.id, p.title, p.content, p.views, p.likes, p.created_at, c.name AS category_name
     FROM posts p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.user_id = ? AND p.status = 'published' AND p.review_status = 'approved' AND p.access_type = 'public'
     ORDER BY p.created_at DESC
     LIMIT 6`,
    [targetId]
  );

  const [postCountRows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM posts
     WHERE user_id = ? AND status = 'published' AND review_status = 'approved' AND access_type = 'public'`,
    [targetId]
  );

  return {
    publicPosts: postRows || [],
    postCount: postCountRows[0] ? Number(postCountRows[0].count || 0) : 0
  };
}

module.exports = {
  loadPublicProfilePosts
};
