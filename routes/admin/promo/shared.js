const { createAdminAuth } = require('../shared');

function createPromoReviewGuard(helpers = {}) {
  return createAdminAuth(helpers);
}

function getPromoExpReward(helpers = {}) {
  return typeof helpers.addExp === 'function' ? helpers.addExp : async () => {};
}

async function loadPromoRequest(pool, requestId) {
  const [rows] = await pool.query(
    `SELECT pr.id, pr.user_id, pr.status, pr.exp_reward, pr.description,
            u.username, u.nickname
     FROM promo_requests pr
     LEFT JOIN users u ON pr.user_id = u.id
     WHERE pr.id = ? LIMIT 1`,
    [requestId]
  );
  return rows && rows[0] ? rows[0] : null;
}

module.exports = {
  createPromoReviewGuard,
  getPromoExpReward,
  loadPromoRequest
};
