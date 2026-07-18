const { loadPostRecord } = require('./detail-queries');

async function loadPostDetailAccessState(pool, req) {
  const postRecord = await loadPostRecord(pool, req.params.id);
  if (!postRecord) {
    return { notFound: true };
  }

  const viewer = req.session.user || null;
  const isAdminUser = Boolean(viewer && viewer.role === 'admin');
  const isOwner = Boolean(viewer && Number(viewer.id) === Number(postRecord.user_id));
  if (!isAdminUser && !isOwner && (postRecord.status !== 'published' || postRecord.review_status !== 'approved')) {
    return { notFound: true };
  }

  await pool.query('UPDATE posts SET views = views + 1 WHERE id = ?', [req.params.id]);

  return {
    postRecord,
    viewer,
    isAdminUser,
    isOwner
  };
}

module.exports = {
  loadPostDetailAccessState
};
