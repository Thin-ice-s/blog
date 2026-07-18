const { createPromoReviewGuard } = require('./shared');
const { normalizePromoRejectRequest } = require('./reject-request');
const { executePromoRejection } = require('./reject-execute');

function registerAdminPromoRejectRoute(app, pool, helpers = {}) {
  const isAdmin = createPromoReviewGuard(helpers);

  app.post('/api/admin/promo-requests/:id/reject', isAdmin, async (req, res) => {
    const request = normalizePromoRejectRequest(req);
    if (!request.ok) {
      return res.json({ success: false, message: request.message });
    }

    try {
      const result = await executePromoRejection(pool, request.requestId, request.adminNote);
      if (!result.ok) {
        return res.status(result.status || 400).json({ success: false, message: result.message });
      }

      return res.json({ success: true, message: 'Promo request rejected' });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to reject promo request' });
    }
  });
}

module.exports = registerAdminPromoRejectRoute;
