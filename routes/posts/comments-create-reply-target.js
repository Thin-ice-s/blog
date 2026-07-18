async function loadReplyParentComment(pool, parentCommentId) {
  const [parentRows] = await pool.query(
    'SELECT id, post_id FROM comments WHERE id = ? LIMIT 1',
    [parentCommentId]
  );

  if (!parentRows || parentRows.length === 0) {
    return { ok: false, status: 404, message: 'Reply target not found' };
  }

  return {
    ok: true,
    parentComment: parentRows[0]
  };
}

module.exports = {
  loadReplyParentComment
};
