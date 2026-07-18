const registerFollowAddRoute = require('./follow-add');
const registerFollowRemoveRoute = require('./follow-remove');
const registerFollowListingRoute = require('./follow-listing');
const registerFollowFollowersRoute = require('./follow-followers');
const registerFollowStatusRoute = require('./follow-status');

function registerSocialFollowRoutes(app, pool, helpers = {}) {
  registerFollowAddRoute(app, pool, helpers);
  registerFollowRemoveRoute(app, pool, helpers);
  registerFollowListingRoute(app, pool, helpers);
  registerFollowFollowersRoute(app, pool, helpers);
  registerFollowStatusRoute(app, pool, helpers);
}

module.exports = registerSocialFollowRoutes;
