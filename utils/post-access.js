async function getApiPostAccessContext(pool, postId, currentUser = null) {
  const safePostId = Math.max(0, Number(postId) || 0);
  if (!safePostId) {
    return { ok: false, status: 400, message: '帖子ID无效' };
  }

  const [rows] = await pool.query(
    `SELECT p.id, p.user_id, p.title, p.status, p.review_status
     FROM posts p
     WHERE p.id = ?
     LIMIT 1`,
    [safePostId]
  );

  if (!rows || rows.length === 0) {
    return { ok: false, status: 404, message: '帖子不存在' };
  }

  const post = rows[0];
  const isAdmin = String(currentUser?.role || '') === 'admin';
  const isOwner = Number(currentUser?.id || 0) === Number(post.user_id || 0);

  if (String(post.status || '') !== 'published' || String(post.review_status || '') !== 'approved') {
    if (!isAdmin && !isOwner) {
      return { ok: false, status: 404, message: '帖子不存在或不可访问' };
    }
  }

  return {
    ok: true,
    status: 200,
    post,
    isAdmin,
    isOwner
  };
}

module.exports = {
  getApiPostAccessContext,
};
