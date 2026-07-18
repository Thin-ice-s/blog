function isAllowedPostReviewAction(action) {
  return new Set(['hide', 'delete', 'reject']).has(action);
}

function buildPostReviewActionMessage(action) {
  if (action === 'hide') return 'Post hidden';
  if (action === 'delete') return 'Post deleted';
  return 'Report rejected';
}

module.exports = {
  isAllowedPostReviewAction,
  buildPostReviewActionMessage
};
