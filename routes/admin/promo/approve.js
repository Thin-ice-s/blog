const { createPromoReviewGuard, getPromoExpReward } = require('./shared');
const { normalizePromoApproveRequest } = require('./approve-request');
const { executePromoApproval } = require('./approve-execute');

function registerAdminPromoApproveRoute(app, pool, helpers = {}) {
  const isAdmin = createPromoReviewGuard(helpers);
  const addExp = getPromoExpReward(helpers);

  app.post('/api/admin/promo-requests/:id/approve', isAdmin, async (req, res) => {
    const request = normalizePromoApproveRequest(req);
    if (!request.ok) {
      return res.json({ success: false, message: request.message });
    }

    try {
      const result = await executePromoApproval(pool, addExp, request.requestId, request.expReward, request.adminNote);
      if (!result.ok) {
        return res.status(result.status || 400).json({ success: false, message: result.message });
      }

      return res.json({ success: true, message: 'Promo request approved' });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to approve promo request' });
    }
  });
}

module.exports = registerAdminPromoApproveRoute;
