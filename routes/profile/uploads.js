const registerProfileUserUploadRoutes = require('./uploads-user');
const registerProfileAdminUploadRoutes = require('./uploads-admin');

function registerProfileUploadRoutes(app, pool, helpers = {}) {
  registerProfileUserUploadRoutes(app, pool, helpers);
  registerProfileAdminUploadRoutes(app, pool, helpers);
}

module.exports = registerProfileUploadRoutes;
