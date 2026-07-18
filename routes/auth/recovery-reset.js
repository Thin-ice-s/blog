const { createRecoveryHelpers } = require('./recovery-shared');
const {
  normalizeRecoveryResetRequest,
  validateRecoveryResetRequest
} = require('./recovery-reset-request');
const { executeRecoveryReset } = require('./recovery-reset-execute');

function registerAuthRecoveryResetRoute(app, pool, helpers = {}) {
  const { verifySecretValue, hashSecretValue } = createRecoveryHelpers(helpers);

  app.post('/api/user/reset-password', async (req, res) => {
    const request = normalizeRecoveryResetRequest(req.body);
    const validation = validateRecoveryResetRequest(request);
    if (!validation.ok) {
      return res.json({ success: false, message: validation.message });
    }

    try {
      const result = await executeRecoveryReset(pool, hashSecretValue, verifySecretValue, request);
      if (!result.ok) {
        const payload = { success: false, message: result.message };
        if (result.code) payload.code = result.code;
        return res.json(payload);
      }

      return res.json({ success: true, message: result.message });
    } catch (err) {
      console.error('重置密码失败:', err.message);
      return res.status(500).json({ success: false, message: '重置密码失败' });
    }
  });
}

module.exports = registerAuthRecoveryResetRoute;
