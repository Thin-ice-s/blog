async function loadPostForInteraction(pool, getApiPostAccessContext, postId, currentUser) {
  if (typeof getApiPostAccessContext !== 'function') {
    return { ok: false, status: 500, message: 'Post access check unavailable' };
  }
  return getApiPostAccessContext(pool, postId, currentUser);
}

module.exports = {
  loadPostForInteraction
};
