async function loadTransactionParentComment(connection, postId, parentId) {
  const [commentRows] = await connection.query(
    'SELECT id, post_id, user_id, parent_id, root_id, floor, status FROM comments WHERE id = ? LIMIT 1 FOR UPDATE',
    [parentId]
  );

  if (!commentRows || commentRows.length === 0) {
    return { ok: false, status: 404, message: 'Reply target not found' };
  }

  const parentComment = commentRows[0];
  if (Number(parentComment.post_id) !== Number(postId)) {
    return { ok: false, status: 400, message: 'Reply target does not belong to this post' };
  }

  if (String(parentComment.status || 'visible') !== 'visible') {
    return { ok: false, status: 400, message: 'Reply target is unavailable' };
  }

  const floor = Math.max(1, Number(parentComment.floor || 1) + 1);
  if (floor > 3) {
    return { ok: false, status: 400, message: 'Reply depth limit reached' };
  }

  return {
    ok: true,
    parentComment,
    rootId: Number(parentComment.root_id || 0) || Number(parentComment.id),
    floor,
    replyTo: Number(parentComment.user_id || 0)
  };
}

module.exports = {
  loadTransactionParentComment
};
