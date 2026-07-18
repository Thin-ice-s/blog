const { loadTransactionPost } = require('./comment-write-transaction-post');
const { loadTransactionParentComment } = require('./comment-write-transaction-parent');

async function prepareCommentTransaction(connection, postId, parentId) {
  const post = await loadTransactionPost(connection, postId);
  if (!post) {
    return { ok: false, status: 404, message: 'Post not found' };
  }

  let parentComment = null;
  let rootId = 0;
  let floor = 1;
  let replyTo = 0;

  if (parentId > 0) {
    const parentResult = await loadTransactionParentComment(connection, postId, parentId);
    if (!parentResult.ok) {
      return parentResult;
    }

    parentComment = parentResult.parentComment;
    rootId = parentResult.rootId;
    floor = parentResult.floor;
    replyTo = parentResult.replyTo;
  }

  return {
    ok: true,
    post,
    parentComment,
    rootId,
    floor,
    replyTo
  };
}

module.exports = {
  prepareCommentTransaction
};
