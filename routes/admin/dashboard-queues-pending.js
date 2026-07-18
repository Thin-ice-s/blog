async function loadAdminDashboardPendingPosts(pool) {
  const [rows] = await pool.query(
    `SELECT p.id, p.title, p.review_status, p.review_reason, p.review_deadline, p.created_at,
            LEFT(REPLACE(REPLACE(COALESCE(p.content, ''), '\r', ' '), '\n', ' '), 180) AS content_preview,
            u.username, u.nickname, c.name AS category_name
     FROM posts p
     LEFT JOIN users u ON p.user_id = u.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.review_status = 'pending'
     ORDER BY p.review_deadline ASC, p.created_at DESC
     LIMIT 12`
  );
  return rows || [];
}

module.exports = {
  loadAdminDashboardPendingPosts
};
