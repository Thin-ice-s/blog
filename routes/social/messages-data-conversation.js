async function loadMessageConversation(pool, currentUserId, userId) {
  const [users] = await pool.query(
    'SELECT id, username, nickname, avatar FROM users WHERE id = ?',
    [userId]
  );
  if (users.length === 0) {
    return { notFound: true };
  }

  const [isFriendRows] = await pool.query(
    `SELECT COUNT(*) AS cnt
     FROM follows f1
     JOIN follows f2
       ON f1.follower_id = ? AND f1.following_id = ?
      AND f2.follower_id = ? AND f2.following_id = ?`,
    [currentUserId, userId, userId, currentUserId]
  );
  if (!isFriendRows[0] || isFriendRows[0].cnt === 0) {
    return { forbidden: true };
  }

  const [messages] = await pool.query(
    `SELECT m.*, u.username, u.nickname, u.avatar
     FROM messages m
     LEFT JOIN users u ON m.from_user_id = u.id
     WHERE (m.from_user_id = ? AND m.to_user_id = ?)
        OR (m.from_user_id = ? AND m.to_user_id = ?)
     ORDER BY m.created_at ASC`,
    [currentUserId, userId, userId, currentUserId]
  );

  await pool.query(
    'UPDATE messages SET is_read = TRUE WHERE to_user_id = ? AND from_user_id = ?',
    [currentUserId, userId]
  );

  return {
    user: users[0],
    messages: messages || []
  };
}

module.exports = {
  loadMessageConversation
};
