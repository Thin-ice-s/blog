const { createCommentRecord } = require('./comment-write');
const { normalizeCommentReplyRequest } = require('./comments-create-reply-request');
const { loadReplyParentComment } = require('./comments-create-reply-target');

async function handleReplyCommentCreateRequest({
  pool,
  req,
  res,
  clearSearchCache,
  getApiPostAccessContext,
  addExp,
  getConfiguredExpReward
}) {
  try {
    const request = normalizeCommentReplyRequest(req);
    if (!request.ok) {
      return res.status(request.status).json({ success: false, message: request.message });
    }

    const parentResult = await loadReplyParentComment(pool, request.parentCommentId);
    if (!parentResult.ok) {
      return res.status(parentResult.status || 404).json({ success: false, message: parentResult.message });
    }

    const result = await createCommentRecord({
      pool,
      postId: Number(parentResult.parentComment.post_id),
      userId: Number(req.session.user.id),
      currentUser: req.session.user || null,
      content: request.content,
      parentId: request.parentCommentId,
      clearSearchCache,
      getApiPostAccessContext,
      addExp,
      getConfiguredExpReward
    });

    if (!result.ok) {
      return res.status(result.status || 500).json({ success: false, message: result.message || 'Reply failed' });
    }

    return res.json({
      success: true,
      message: 'Reply created',
      commentId: result.commentId,
      comment: result.comment
    });
  } catch (err) {
    console.error('[COMMENT REPLY] failed:', err && err.stack ? err.stack : err);
    return res.status(500).json({ success: false, message: err.message || 'Reply failed' });
  }
}

module.exports = {
  handleReplyCommentCreateRequest
};
