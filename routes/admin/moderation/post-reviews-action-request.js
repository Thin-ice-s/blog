function normalizePostReviewActionRequest(req) {
  const action = String(req.body && req.body.action || 'hide').trim().toLowerCase();
  const adminNote = String(req.body && req.body.adminNote || '').trim();

  return {
    action,
    adminNote
  };
}

module.exports = {
  normalizePostReviewActionRequest
};
