const { applyPostReportContentAction } = require('./post-reviews-decision-action');
const { notifyPostReportReviewTargets } = require('./post-reviews-decision-notify');

async function applyPostReportDecision({
  connection,
  req,
  report,
  action,
  adminNote,
  cleanupPostAssociations,
  notifyUsersById
}) {
  await applyPostReportContentAction({
    connection,
    req,
    report,
    action,
    adminNote,
    cleanupPostAssociations
  });

  await connection.query(
    `UPDATE post_reports
     SET status = 'reviewed',
         handled_action = ?,
         handled_by = ?,
         handled_at = NOW(),
         admin_note = ?
     WHERE post_id = ? AND status = 'pending'`,
    [action, req.session.user.id, adminNote || null, report.post_id]
  );

  await notifyPostReportReviewTargets({
    connection,
    report,
    action,
    adminNote,
    notifyUsersById
  });
}

module.exports = {
  applyPostReportDecision
};
