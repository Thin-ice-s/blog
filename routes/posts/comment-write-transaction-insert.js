async function insertTransactionComment(connection, values) {
  const {
    postId,
    userId,
    content,
    parentId,
    rootId,
    replyTo,
    floor
  } = values;

  const [result] = await connection.query(
    'INSERT INTO comments (post_id, user_id, content, parent_id, root_id, reply_to, floor) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [postId, userId, content, parentId, rootId, replyTo, floor]
  );

  return result;
}

module.exports = {
  insertTransactionComment
};
