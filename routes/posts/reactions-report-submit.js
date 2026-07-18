const { createPostContext } = require('./shared');

async function submitPostReport(pool, req, helpers = {}, preparation) {
  const { clearSearchCache, notifyAdmins } = createPostContext(helpers);
  const postId = preparation.postId;
  const reason = preparation.reason;

  const [existing] = await pool.query(
    'SELECT id FROM post_reports WHERE post_id = ? AND reporter_id = ? AND status = ? LIMIT 1',
    [postId, req.session.user.id, 'pending']
  );
  if (existing.length > 0) {
    return {
      status: 200,
      body: { success: true, message: '你已经提交过这篇帖子举报，请等待管理员处理' }
    };
  }

  const [postRows] = await pool.query('SELECT title, user_id FROM posts WHERE id = ? LIMIT 1', [postId]);
  const post = postRows && postRows[0] ? postRows[0] : null;

  await pool.query(
    'INSERT INTO post_reports (post_id, reporter_id, reason, status) VALUES (?, ?, ?, ?)',
    [postId, req.session.user.id, reason, 'pending']
  );

  await notifyAdmins(
    pool,
    'post_report',
    `${req.session.user.nickname || req.session.user.username} 举报了一篇帖子《${post?.title || postId}》`,
    postId
  );

  if (typeof clearSearchCache === 'function') clearSearchCache();
  return {
    status: 200,
    body: { success: true, message: '举报已提交，管理员已收到通知' }
  };
}

module.exports = {
  submitPostReport
};
