async function loadPostDetailComments(pool, postId) {
  const commentsQuery = 'SELECT c.id, c.post_id, c.user_id, c.content, c.likes, c.parent_id, c.root_id, c.reply_to, c.floor, c.status, c.created_at, c.updated_at, u.username, u.nickname, u.avatar, ru.username AS reply_to_username, ru.nickname AS reply_to_nickname FROM comments c LEFT JOIN users u ON c.user_id = u.id LEFT JOIN users ru ON c.reply_to = ru.id WHERE c.post_id = ? ORDER BY c.created_at DESC, c.id DESC';
  const [commentsResult] = await pool.query(commentsQuery, [postId]);
  return commentsResult || [];
}

module.exports = {
  loadPostDetailComments
};
