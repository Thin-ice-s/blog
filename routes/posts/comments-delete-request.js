function normalizeCommentDeleteRequest(req) {
  const commentId = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(commentId) || commentId <= 0) {
    return { ok: false, status: 400, message: 'Comment ID is invalid' };
  }

  return {
    ok: true,
    commentId
  };
}

module.exports = {
  normalizeCommentDeleteRequest
};
