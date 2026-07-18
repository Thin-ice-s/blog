const { createLoginGuard, createCommerceContext } = require('./shared');
const { normalizeRechargeSubmitRequest } = require('./recharge-submit-request');
const { executeRechargeSubmit } = require('./recharge-submit-execute');

function registerRechargeSubmitRoute(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const {
    loadSettings,
    calculatePointAmount,
    getRechargeMinAmountYuan,
    normalizePaymentMethod,
    createPointRecharge
  } = createCommerceContext(helpers);

  app.post('/api/recharge', isLogin, async (req, res) => {
    try {
      const request = normalizeRechargeSubmitRequest(req.body, {
        loadSettings,
        getRechargeMinAmountYuan,
        normalizePaymentMethod
      });
      if (!request.ok) {
        return res.status(request.status).json({ success: false, message: request.message });
      }

      const result = await executeRechargeSubmit(pool, {
        userId: req.session.user.id,
        amountYuan: request.amountYuan,
        note: request.note,
        paymentMethod: request.paymentMethod,
        pointsPerYuan: request.pointsPerYuan,
        createPointRecharge,
        calculatePointAmount
      });

      if (!result.ok) {
        return res.status(result.status || 500).json({ success: false, message: result.message });
      }

      return res.json(result.response);
    } catch (err) {
      console.error('[API RECHARGE] failed:', err && err.stack ? err.stack : err);
      return res.status(500).json({
        success: false,
        message: err && err.message ? err.message : 'Recharge failed'
      });
    }
  });
}

module.exports = registerRechargeSubmitRoute;
