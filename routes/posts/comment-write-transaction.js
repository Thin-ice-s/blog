const { COMMENT_DETAIL_SQL } = require('./comment-write-sql');
const { ensureCommentTransactionAccess } = require('./comment-write-transaction-access');
const { runCommentTransaction } = require('./comment-write-transaction-run');

async function createCommentTransaction({
  pool,
  postId,
  userId,
  content,
  parentId = 0,
  currentUser,
  getApiPostAccessContext
}) {
  const access = await ensureCommentTransactionAccess(pool, postId, currentUser, getApiPostAccessContext);
  if (!access.ok) {
    return access;
  }

  return runCommentTransaction({
    pool,
    postId,
    userId,
    content,
    parentId
  });
}

module.exports = {
  createCommentTransaction,
  COMMENT_DETAIL_SQL
};
