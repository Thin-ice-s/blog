const registerFeedFeaturedApiRoute = require('./api-featured');
const registerFeedStickyApiRoute = require('./api-sticky');
const registerFeedHotApiRoute = require('./api-hot');
const registerFeedRandomApiRoute = require('./api-random');

function registerFeedApiRoutes(app, pool, helpers = {}) {
  registerFeedFeaturedApiRoute(app, pool, helpers);
  registerFeedStickyApiRoute(app, pool, helpers);
  registerFeedHotApiRoute(app, pool, helpers);
  registerFeedRandomApiRoute(app, pool, helpers);
}

module.exports = registerFeedApiRoutes;
