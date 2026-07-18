async function markMessageAsRead(pool, currentUserId, messageId) {
  await pool.query(
    'UPDATE messages SET is_read = TRUE WHERE id = ? AND to_user_id = ?',
    [messageId, currentUserId]
  );
}

module.exports = {
  markMessageAsRead
};
