async function notifyCommentCreated({ pool, post, parentComment, currentUser, userId, clearSearchCache, commentId }) {
  const [me] = await pool.query('SELECT nickname, username FROM users WHERE id = ?', [userId]);
  const myName = me[0]?.nickname || me[0]?.username || 'Someone';

  if (parentComment && Number(parentComment.user_id) !== Number(userId)) {
    await pool.query(
      'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
      [parentComment.user_id, 'reply', `${myName} replied to your comment`, post.id]
    );
  } else if (Number(post.user_id) !== Number(userId)) {
    await pool.query(
      'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
      [post.user_id, 'comment', `${myName} commented on your post "${post.title || ''}"`, post.id]
    );
  }

  if (typeof clearSearchCache === 'function') {
    clearSearchCache();
  }

  return {
    ok: true,
    status: 200,
    commentId
  };
}

module.exports = {
  notifyCommentCreated
};
