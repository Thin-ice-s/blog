async function loadNotifications(pool, userId) {
  const [notifications] = await pool.query(
    `SELECT id, user_id, type, content, related_id, is_read, created_at
     FROM notifications
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );
  return notifications || [];
}

module.exports = {
  loadNotifications
};
