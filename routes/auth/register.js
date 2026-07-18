const { createAuthContext } = require('./shared');
const {
  normalizeRegisterRequest,
  validateRegisterRequest
} = require('./register-request');
const { executeRegisterSubmission } = require('./register-execute');

function registerAuthRegisterRoute(app, pool, helpers = {}) {
  const { hashSecretValue } = createAuthContext(helpers);
  const loadSettings = typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({});

  app.post('/api/register', async (req, res) => {
    const request = normalizeRegisterRequest(req.body);
    const validation = await validateRegisterRequest(pool, request, loadSettings());
    if (!validation.ok) {
      return res.json({ success: false, message: validation.message });
    }

    try {
      const result = await executeRegisterSubmission(pool, hashSecretValue, request);
      return res.json(result);
    } catch (err) {
      console.error('注册失败:', err.message);
      return res.status(500).json({ success: false, message: '注册失败' });
    }
  });
}

module.exports = registerAuthRegisterRoute;
