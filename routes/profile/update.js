const { createProfileContext } = require('./shared');
const { normalizeProfileUpdateRequest } = require('./update-request');
const { saveProfileUpdate } = require('./update-save');

function registerProfileUpdateRoutes(app, pool, helpers = {}) {
  const {
    isLogin,
    normalizePhoneNumber,
    isValidPhoneNumber,
    clearSearchCache
  } = createProfileContext(helpers);

  app.post('/api/user/update', isLogin, async (req, res) => {
    try {
      const request = normalizeProfileUpdateRequest(req.body, {
        normalizePhoneNumber,
        isValidPhoneNumber
      });
      if (!request.ok) {
        return res.status(request.status).json({ success: false, message: request.message });
      }

      const result = await saveProfileUpdate(pool, req.session.user.id, request);
      if (!result.ok) {
        return res.status(result.status || 500).json({ success: false, message: result.message });
      }

      if (clearSearchCache) {
        clearSearchCache();
      }

      req.session.user.nickname = request.nickname;
      req.session.user.email = request.email;
      req.session.user.phone = request.phone;
      req.session.user.bio = request.bio;
      req.session.user.location = request.location;

      return res.json({ success: true, message: 'Profile updated' });
    } catch (err) {
      console.error('[PROFILE UPDATE] failed:', err && err.stack ? err.stack : err);
      return res.status(500).json({ success: false, message: err.message || 'Profile update failed' });
    }
  });
}

module.exports = registerProfileUpdateRoutes;
