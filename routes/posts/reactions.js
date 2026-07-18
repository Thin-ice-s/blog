const registerPostLikeRoute = require('./reactions-like');
const registerPostUnlikeRoute = require('./reactions-unlike');
const registerPostReportRoute = require('./reactions-report');

function registerPostReactionRoutes(app, pool, helpers = {}) {
  registerPostLikeRoute(app, pool, helpers);
  registerPostUnlikeRoute(app, pool, helpers);
  registerPostReportRoute(app, pool, helpers);
}

module.exports = registerPostReactionRoutes;
