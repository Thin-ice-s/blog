async function loadTransactionPost(connection, postId) {
  const [postRows] = await connection.query(
    'SELECT id, user_id, title FROM posts WHERE id = ? LIMIT 1 FOR UPDATE',
    [postId]
  );
  return postRows && postRows[0] ? postRows[0] : null;
}

module.exports = {
  loadTransactionPost
};
