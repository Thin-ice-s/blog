async function notifyPostReportReviewTargets({
  connection,
  report,
  action,
  adminNote,
  notifyUsersById
}) {
  const [reviewedReports] = await connection.query(
    'SELECT DISTINCT reporter_id FROM post_reports WHERE post_id = ? AND status = ?',
    [report.post_id, 'reviewed']
  );
  const reporterIds = reviewedReports.map(row => row.reporter_id).filter(Boolean);
  const actionLabel = action === 'hide' ? 'hidden' : action === 'delete' ? 'deleted' : 'rejected';
  const actionNote = adminNote ? `, note: ${adminNote}` : '';
  const postTitle = report.post_title || `Post #${report.post_id || report.id}`;

  await notifyUsersById(
    connection,
    reporterIds,
    'post_report_reviewed',
    `${postTitle} report handled: ${actionLabel}${actionNote}`,
    report.post_id || report.id
  );

  if (report.author_id && action !== 'reject') {
    await notifyUsersById(
      connection,
      report.author_id,
      action === 'hide' ? 'post_hidden' : 'post_deleted',
      `${postTitle} was ${actionLabel} by staff${actionNote}`,
      report.post_id
    );
  }
}

module.exports = {
  notifyPostReportReviewTargets
};
