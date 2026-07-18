const { applyPostReportDecision } = require('./post-reviews-decision');

async function runPostReviewActionTransaction({
  connection,
  req,
  report,
  action,
  adminNote,
  cleanupPostAssociations,
  notifyUsersById,
  clearSearchCache
}) {
  await applyPostReportDecision({
    connection,
    req,
    report,
    action,
    adminNote,
    cleanupPostAssociations,
    notifyUsersById
  });

  if (clearSearchCache) {
    clearSearchCache();
  }

  await connection.commit();

  return {
    ok: true,
    message: action === 'hide' ? 'Post hidden' : action === 'delete' ? 'Post deleted' : 'Report rejected'
  };
}

module.exports = {
  runPostReviewActionTransaction
};
