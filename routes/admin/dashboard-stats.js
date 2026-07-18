async function loadAdminDashboardStats(pool) {
  const [
    [userCount],
    [postCount],
    [commentCount],
    [viewCount],
    [pendingReviewCount],
    [approvedReviewCount],
    [rejectedReviewCount],
    [reportCount],
    [violationCount],
    [forbiddenCount]
  ] = await Promise.all([
    pool.query('SELECT COUNT(*) as count FROM users'),
    pool.query('SELECT COUNT(*) as count FROM posts'),
    pool.query('SELECT COUNT(*) as count FROM comments'),
    pool.query('SELECT COALESCE(SUM(views), 0) as count FROM posts'),
    pool.query("SELECT COUNT(*) as count FROM posts WHERE review_status = 'pending'"),
    pool.query("SELECT COUNT(*) as count FROM posts WHERE review_status = 'approved'"),
    pool.query("SELECT COUNT(*) as count FROM posts WHERE review_status = 'rejected'"),
    pool.query("SELECT COUNT(*) as count FROM post_reports WHERE status = 'pending'"),
    pool.query("SELECT COUNT(*) as count FROM posts WHERE review_status = 'rejected'"),
    pool.query("SELECT COUNT(*) as count FROM forbidden_words WHERE is_active = 1")
  ]);

  return {
    users: userCount[0].count,
    posts: postCount[0].count,
    comments: commentCount[0].count,
    views: viewCount[0].count || 0,
    pendingReviews: pendingReviewCount[0].count,
    approvedReviews: approvedReviewCount[0].count,
    rejectedReviews: rejectedReviewCount[0].count,
    reports: reportCount[0].count,
    violations: violationCount[0].count,
    forbiddenWords: forbiddenCount[0].count
  };
}

module.exports = {
  loadAdminDashboardStats
};
