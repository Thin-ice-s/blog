async function loadAdminDashboardRecentViolations(pool) {
  const [rows] = await pool.query(
    `SELECT p.id, p.title, p.review_reason, p.reviewed_at, u.username, u.nickname
     FROM posts p
     LEFT JOIN users u ON p.user_id = u.id
     WHERE p.review_status = 'rejected'
     ORDER BY p.reviewed_at DESC, p.created_at DESC
     LIMIT 8`
  );
  return rows || [];
}

module.exports = {
  loadAdminDashboardRecentViolations
};
