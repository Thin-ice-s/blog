const registerProfileAccountRoutes = require('./account');
const registerProfileSocialRoutes = require('./social');

function registerProfilePageRoutes(app, pool, helpers = {}) {
  registerProfileAccountRoutes(app, pool, helpers);
  registerProfileSocialRoutes(app, pool, helpers);
}

module.exports = registerProfilePageRoutes;
