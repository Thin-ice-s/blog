function normalizeCommentReplyRequest(req) {
  const parentCommentId = Number.parseInt(req.params.id, 10);
  const content = String((req.body && req.body.content) || '').trim();

  if (!Number.isInteger(parentCommentId) || parentCommentId <= 0) {
    return { ok: false, status: 400, message: 'Comment ID is invalid' };
  }

  if (!content) {
    return { ok: false, status: 400, message: 'Reply content is required' };
  }

  return {
    ok: true,
    parentCommentId,
    content
  };
}

module.exports = {
  normalizeCommentReplyRequest
};
