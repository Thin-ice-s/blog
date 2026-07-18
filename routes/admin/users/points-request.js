function normalizeAdminUserExpValue(body = {}) {
  return Math.max(0, Number(body && body.exp) || 0);
}

function normalizeAdminUserBalancePointsValue(body = {}) {
  return Math.max(0, Number(body && body.balance_points) || 0);
}

function normalizeAdminUserPointReason(body = {}, fallback) {
  return String((body && body.reason) || fallback || '').trim();
}

module.exports = {
  normalizeAdminUserExpValue,
  normalizeAdminUserBalancePointsValue,
  normalizeAdminUserPointReason
};
