const registerFavoriteListRoute = require('./favorites-list');
const registerFavoriteAddRoute = require('./favorites-add');
const registerFavoriteRemoveRoute = require('./favorites-remove');
const registerFavoriteStatusRoute = require('./favorites-status');

function registerSocialFavoriteRoutes(app, pool, helpers = {}) {
  registerFavoriteListRoute(app, pool, helpers);
  registerFavoriteAddRoute(app, pool, helpers);
  registerFavoriteRemoveRoute(app, pool, helpers);
  registerFavoriteStatusRoute(app, pool, helpers);
}

module.exports = registerSocialFavoriteRoutes;
