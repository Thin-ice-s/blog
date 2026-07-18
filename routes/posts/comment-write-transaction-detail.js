const { COMMENT_DETAIL_SQL } = require('./comment-write-sql');

async function loadTransactionCommentDetail(pool, commentId, fallback) {
  const [commentRows] = await pool.query(COMMENT_DETAIL_SQL, [commentId]);
  return commentRows && commentRows[0] ? commentRows[0] : {
    id: commentId,
    post_id: fallback.postId,
    user_id: fallback.userId,
    content: fallback.content,
    parent_id: fallback.parentId,
    root_id: fallback.rootId,
    reply_to: fallback.replyTo,
    floor: fallback.floor,
    status: 'visible'
  };
}

module.exports = {
  loadTransactionCommentDetail
};
