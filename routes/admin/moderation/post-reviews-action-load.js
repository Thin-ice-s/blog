async function loadPostReviewRecord(connection, reviewId) {
  const [reports] = await connection.query(
    `SELECT pr.id, pr.post_id, pr.reporter_id, pr.reason, pr.status,
            p.title AS post_title, p.user_id AS author_id
     FROM post_reports pr
     LEFT JOIN posts p ON pr.post_id = p.id
     WHERE pr.id = ?
     LIMIT 1
     FOR UPDATE`,
    [reviewId]
  );

  if (reports.length === 0) {
    return { ok: false, status: 404, message: 'Report record not found' };
  }

  const report = reports[0];
  if (report.status !== 'pending') {
    return { ok: false, status: 400, message: 'This report has already been handled' };
  }

  return {
    ok: true,
    report
  };
}

module.exports = {
  loadPostReviewRecord
};
