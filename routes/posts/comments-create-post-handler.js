const { createCommentRecord } = require('./comment-write');

async function handlePostCommentCreateRequest({
  pool,
  req,
  res,
  clearSearchCache,
  getApiPostAccessContext,
  addExp,
  getConfiguredExpReward
}) {
  try {
    const postId = Number.parseInt(req.params.id, 10);
    const userId = Number(req.session.user.id);
    const content = String((req.body && req.body.content) || '').trim();
    const parentId = Math.max(0, Number.parseInt(req.body && req.body.parentId, 10) || 0);

    if (!Number.isInteger(postId) || postId <= 0) {
      return res.status(400).json({ success: false, message: '帖子 ID 无效' });
    }
    if (!content) {
      return res.status(400).json({ success: false, message: '评论内容不能为空' });
    }

    const result = await createCommentRecord({
      pool,
      postId,
      userId,
      currentUser: req.session.user || null,
      content,
      parentId,
      clearSearchCache,
      getApiPostAccessContext,
      addExp,
      getConfiguredExpReward
    });

    if (!result.ok) {
      return res.status(result.status || 500).json({ success: false, message: result.message || '评论失败' });
    }

    return res.json({
      success: true,
      message: '评论创建成功',
      commentId: result.commentId,
      comment: result.comment
    });
  } catch (err) {
    console.error('评论创建失败:', err && err.stack ? err.stack : err);
    return res.status(500).json({ success: false, message: err.message || '评论创建失败' });
  }
}

module.exports = {
  handlePostCommentCreateRequest
};
