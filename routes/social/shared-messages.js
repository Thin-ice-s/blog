async function loadMessageThreads(pool, userId) {
  const [messages] = await pool.query(
    `SELECT m.id, m.from_user_id, m.to_user_id, m.content, m.is_read, m.created_at,
            u.username, u.nickname, u.avatar
     FROM messages m
     LEFT JOIN users u ON u.id = IF(m.from_user_id = ?, m.to_user_id, m.from_user_id)
     WHERE m.id IN (
       SELECT MAX(id) FROM messages
       WHERE from_user_id = ? OR to_user_id = ?
       GROUP BY LEAST(from_user_id, to_user_id), GREATEST(from_user_id, to_user_id)
     )
     ORDER BY m.created_at DESC`,
    [userId, userId, userId]
  );
  return messages || [];
}

module.exports = {
  loadMessageThreads
};
