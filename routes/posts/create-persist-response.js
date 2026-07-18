function buildPostCreateResponse(prepared, postId) {
  return {
    success: prepared.reviewStatus !== 'rejected',
    message: prepared.reviewStatus === 'rejected'
      ? `帖子包含违规内容：${prepared.reviewReason}`
      : prepared.reviewStatus === 'pending'
        ? '帖子已提交审核'
        : '发布成功',
    postId,
    reviewStatus: prepared.reviewStatus,
    reviewReason: prepared.reviewReason
  };
}

module.exports = {
  buildPostCreateResponse
};
