async function loadAdminDashboardRecentReports(pool) {
  const [rows] = await pool.query(
    `SELECT pr.*, p.title AS post_title, p.id AS post_id, u.username AS reporter_username, u.nickname AS reporter_nickname,
            au.username AS author_username, au.nickname AS author_nickname
     FROM post_reports pr
     LEFT JOIN posts p ON pr.post_id = p.id
     LEFT JOIN users u ON pr.reporter_id = u.id
     LEFT JOIN users au ON p.user_id = au.id
     WHERE pr.status = 'pending'
     ORDER BY pr.created_at DESC
     LIMIT 8`
  );
  return rows || [];
}

module.exports = {
  loadAdminDashboardRecentReports
};
