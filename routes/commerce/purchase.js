const { createLoginGuard, createCommerceContext } = require('./shared');
const {
  normalizePostPurchaseRequest,
  runPostPurchaseRequest
} = require('./purchase-state');

function registerCommercePurchaseRoutes(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const {
    clearSearchCache,
    createPostPurchase
  } = createCommerceContext(helpers);

  app.post('/api/posts/:id/purchase', isLogin, async (req, res) => {
    try {
      const request = normalizePostPurchaseRequest(req.params.id);
      if (!request.ok) {
        return res.status(request.status).json({ success: false, message: request.message });
      }

      const result = await runPostPurchaseRequest(pool, {
        postId: request.postId,
        userId: req.session.user.id,
        createPostPurchase,
        clearSearchCache,
        purchaseNote: request.purchaseNote
      });

      if (!result.ok) {
        return res.status(result.status || 400).json({ success: false, message: result.message });
      }

      return res.json(result.response);
    } catch (err) {
      console.error('[API POST PURCHASE] 处理失败:', err && err.stack ? err.stack : err);
      return res.status(500).json({
        success: false,
        message: err && err.message ? err.message : '购买失败'
      });
    }
  });
}

module.exports = registerCommercePurchaseRoutes;
