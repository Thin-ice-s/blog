const registerProfileMyPostsPage = require('./social-my-posts');
const registerProfileFavoritesPage = require('./social-favorites');
const registerProfileFollowersPage = require('./social-followers');

function registerProfileSocialRoutes(app, pool, helpers = {}) {
  registerProfileMyPostsPage(app, pool, helpers);
  registerProfileFavoritesPage(app, pool, helpers);
  registerProfileFollowersPage(app, pool, helpers);
}

module.exports = registerProfileSocialRoutes;
