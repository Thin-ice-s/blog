const registerProfileUpdateRoutes = require('./update');
const registerProfileMediaUploadRoutes = require('./uploads-media');

function registerProfileUserUploadRoutes(app, pool, helpers = {}) {
  registerProfileUpdateRoutes(app, pool, helpers);
  registerProfileMediaUploadRoutes(app, pool, helpers);
}

module.exports = registerProfileUserUploadRoutes;
