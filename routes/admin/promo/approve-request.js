function normalizePromoApproveRequest(req) {
  const requestId = Number.parseInt(req.params.id, 10);
  const expReward = Number.parseInt(req.body.expReward, 10);
  const adminNote = String(req.body.adminNote || '').trim();

  if (!Number.isInteger(requestId) || requestId <= 0) {
    return { ok: false, status: 400, message: 'Invalid parameters' };
  }

  if (!Number.isInteger(expReward) || expReward < 1) {
    return { ok: false, status: 400, message: 'exp reward must be greater than 0' };
  }

  return {
    ok: true,
    requestId,
    expReward,
    adminNote
  };
}

module.exports = {
  normalizePromoApproveRequest
};
