async function applyPostReportContentAction({
  connection,
  req,
  report,
  action,
  adminNote,
  cleanupPostAssociations
}) {
  if (action === 'hide') {
    await connection.query(
      `UPDATE posts
       SET status = 'hidden',
           review_status = 'rejected',
           review_reason = ?,
           reviewed_at = NOW(),
           reviewed_by = ?,
           review_deadline = NULL
       WHERE id = ?`,
      [adminNote || 'Post hidden by admin', req.session.user.id, report.post_id]
    );
  } else if (action === 'delete') {
    await cleanupPostAssociations(connection, report.post_id);
    await connection.query('DELETE FROM posts WHERE id = ?', [report.post_id]);
  }
}

module.exports = {
  applyPostReportContentAction
};
