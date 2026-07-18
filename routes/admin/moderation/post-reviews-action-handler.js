const { loadPostReviewRecord } = require('./post-reviews-action-load');
const { isAllowedPostReviewAction } = require('./post-reviews-action-shared');
const { runPostReviewActionTransaction } = require('./post-reviews-action-run');
const { normalizePostReviewActionRequest } = require('./post-reviews-action-request');

async function handleAdminPostReviewActionRequest({
  pool,
  req,
  res,
  cleanupPostAssociations,
  notifyUsersById,
  clearSearchCache
}) {
  const request = normalizePostReviewActionRequest(req);
  const action = request.action;
  const adminNote = request.adminNote;
  if (!isAllowedPostReviewAction(action)) {
    return res.status(400).json({ success: false, message: 'Unsupported review action' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const reportResult = await loadPostReviewRecord(connection, req.params.id);
    if (!reportResult.ok) {
      await connection.rollback();
      return res.status(reportResult.status).json({ success: false, message: reportResult.message });
    }

    const result = await runPostReviewActionTransaction({
      connection,
      req,
      report: reportResult.report,
      action,
      adminNote,
      cleanupPostAssociations,
      notifyUsersById,
      clearSearchCache
    });

    return res.json({ success: true, message: result.message });
  } catch (err) {
    try {
      await connection.rollback();
    } catch (_) {}
    return res.status(500).json({ success: false, message: 'Post review action failed' });
  } finally {
    connection.release();
  }
}

module.exports = {
  handleAdminPostReviewActionRequest
};
