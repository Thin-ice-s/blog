async function loadPostForInteraction(pool, getApiPostAccessContext, postId, currentUser) {
  if (typeof getApiPostAccessContext !== 'function') {
    return { ok: false, status: 500, message: '帖子访问校验不可用' };
  }
  return getApiPostAccessContext(pool, postId, currentUser);
}

function parsePostId(value) {
  const postId = Number.parseInt(value, 10);
  return Number.isInteger(postId) && postId > 0 ? postId : null;
}

module.exports = {
  loadPostForInteraction,
  parsePostId
};
