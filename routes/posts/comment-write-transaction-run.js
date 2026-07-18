const { prepareCommentTransaction } = require('./comment-write-transaction-prepare');
const { finalizeCommentTransaction } = require('./comment-write-transaction-finalize');

async function runCommentTransaction({ pool, postId, userId, content, parentId = 0 }) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const prepared = await prepareCommentTransaction(connection, postId, parentId);
    if (!prepared.ok) {
      await connection.rollback();
      return prepared;
    }

    const result = await finalizeCommentTransaction({
      connection,
      pool,
      postId,
      userId,
      content,
      parentId,
      rootId: prepared.rootId,
      replyTo: prepared.replyTo,
      floor: prepared.floor
    });

    return Object.assign(result, {
      post: prepared.post,
      parentComment: prepared.parentComment
    });
  } catch (err) {
    try {
      await connection.rollback();
    } catch (_) {}
    return {
      ok: false,
      status: 500,
      message: err.message || 'Failed to publish comment'
    };
  } finally {
    connection.release();
  }
}

module.exports = {
  runCommentTransaction
};
