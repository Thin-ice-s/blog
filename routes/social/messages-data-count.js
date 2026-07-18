async function loadUnreadMessageCount(pool, userId) {
  const [result] = await pool.query(
    'SELECT COUNT(*) as count FROM messages WHERE to_user_id = ? AND is_read = FALSE',
    [userId]
  );
  return result[0] ? Number(result[0].count || 0) : 0;
}

module.exports = {
  loadUnreadMessageCount
};
