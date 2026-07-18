async function ensureCommentTransactionAccess(pool, postId, currentUser, getApiPostAccessContext) {
  if (typeof getApiPostAccessContext !== 'function') {
    return { ok: false, status: 500, message: 'Post access check unavailable' };
  }

  return getApiPostAccessContext(pool, postId, currentUser);
}

module.exports = {
  ensureCommentTransactionAccess
};
