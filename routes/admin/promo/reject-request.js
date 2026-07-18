function normalizePromoRejectRequest(req) {
  const requestId = Number.parseInt(req.params.id, 10);
  const adminNote = String(req.body.adminNote || '').trim();

  if (!Number.isInteger(requestId) || requestId <= 0) {
    return { ok: false, status: 400, message: 'Invalid parameters' };
  }

  if (!adminNote) {
    return { ok: false, status: 400, message: 'Rejection note is required' };
  }

  return {
    ok: true,
    requestId,
    adminNote
  };
}

module.exports = {
  normalizePromoRejectRequest
};
