const registerPostDetailRoute = require('./detail');
const registerPostCreatePageRoute = require('./create-page');
const registerPostEditPageRoute = require('./edit-page');

function registerPostPageRoutes(app, pool, helpers = {}) {
  registerPostDetailRoute(app, pool, helpers);
  registerPostCreatePageRoute(app, pool, helpers);
  registerPostEditPageRoute(app, pool, helpers);
}

module.exports = registerPostPageRoutes;
