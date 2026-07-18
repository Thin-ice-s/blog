const registerProfileImageUploadRoute = require('./uploads-image');
const registerProfileFileUploadRoute = require('./uploads-file');
const registerProfileAvatarUploadRoute = require('./uploads-avatar');

function registerProfileMediaUploadRoutes(app, pool, helpers = {}) {
  registerProfileImageUploadRoute(app, pool, helpers);
  registerProfileFileUploadRoute(app, pool, helpers);
  registerProfileAvatarUploadRoute(app, pool, helpers);
}

module.exports = registerProfileMediaUploadRoutes;
