const { insertTransactionComment } = require('./comment-write-transaction-insert');
const { loadTransactionCommentDetail } = require('./comment-write-transaction-detail');

async function finalizeCommentTransaction({
  connection,
  pool,
  postId,
  userId,
  content,
  parentId,
  rootId,
  replyTo,
  floor
}) {
  const result = await insertTransactionComment(connection, {
    postId,
    userId,
    content,
    parentId,
    rootId,
    replyTo,
    floor
  });

  await connection.commit();

  const comment = await loadTransactionCommentDetail(pool, result.insertId, {
    postId,
    userId,
    content,
    parentId,
    rootId,
    replyTo,
    floor
  });

  return {
    ok: true,
    status: 200,
    comment
  };
}

module.exports = {
  finalizeCommentTransaction
};
