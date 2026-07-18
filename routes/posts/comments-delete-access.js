async function loadCommentDeleteTarget(connection, commentId, currentUser) {
  const [rows] = await connection.query(
    'SELECT id, post_id, user_id, parent_id FROM comments WHERE id = ? LIMIT 1 FOR UPDATE',
    [commentId]
  );

  if (!rows || rows.length === 0) {
    return { ok: false, status: 404, message: '评论不存在' };
  }

  const comment = rows[0];
  const canDelete = Boolean(currentUser && (String(currentUser.role || '') === 'admin' || Number(currentUser.id) === Number(comment.user_id)));
  if (!canDelete) {
    return { ok: false, status: 403, message: '没有权限删除该评论' };
  }

  return {
    ok: true,
    comment
  };
}

module.exports = {
  loadCommentDeleteTarget
};
