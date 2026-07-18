const { loadPostForInteraction } = require('./comment-write-access');
const { createCommentTransaction } = require('./comment-write-transaction');
const { notifyCommentCreated } = require('./comment-write-notify');
const { COMMENT_DETAIL_SQL } = require('./comment-write-sql');

async function createCommentRecord({
  pool,
  postId,
  userId,
  currentUser,
  content,
  parentId = 0,
  clearSearchCache,
  getApiPostAccessContext,
  addExp,
  getConfiguredExpReward
}) {
  const access = await loadPostForInteraction(pool, getApiPostAccessContext, postId, currentUser);
  if (!access.ok) {
    return access;
  }

  const txResult = await createCommentTransaction({
    pool,
    postId,
    userId,
    content,
    parentId,
    currentUser,
    getApiPostAccessContext
  });

  if (!txResult.ok) {
    return txResult;
  }

  await notifyCommentCreated({
    pool,
    post: txResult.post,
    parentComment: txResult.parentComment,
    currentUser,
    userId,
    clearSearchCache,
    commentId: txResult.comment.id
  });

  if (typeof addExp === 'function') {
    try {
      const reward = typeof getConfiguredExpReward === 'function'
        ? getConfiguredExpReward('create_comment', 5)
        : 5;
      await addExp(
        userId,
        'create_comment',
        reward,
        parentId > 0 ? '回复奖励' : '评论奖励'
      );
    } catch (err) {
      console.error('[COMMENT EXP] reward failed:', err && err.message ? err.message : err);
    }
  }

  return {
    ok: true,
    status: 200,
    commentId: txResult.comment.id,
    comment: txResult.comment
  };
}

module.exports = {
  loadPostForInteraction,
  COMMENT_DETAIL_SQL,
  createCommentRecord
};
