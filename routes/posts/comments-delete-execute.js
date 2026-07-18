const { loadCommentDeleteTarget } = require('./comments-delete-access');
const { collectCommentDeleteIds } = require('./comments-delete-tree');

async function executeCommentDelete(connection, commentId, currentUser) {
  const targetResult = await loadCommentDeleteTarget(connection, commentId, currentUser);
  if (!targetResult.ok) {
    return targetResult;
  }

  const deleteIds = await collectCommentDeleteIds(connection, commentId);
  if (deleteIds.length > 0) {
    const placeholders = deleteIds.map(() => '?').join(',');
    await connection.query(`DELETE FROM comments WHERE id IN (${placeholders})`, deleteIds);
  }

  return {
    ok: true,
    removedCount: deleteIds.length
  };
}

module.exports = {
  executeCommentDelete
};
