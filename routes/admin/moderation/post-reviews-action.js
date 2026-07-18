const { createAdminAuth } = require('../shared');
const { handleAdminPostReviewActionRequest } = require('./post-reviews-action-handler');

function registerAdminPostReviewActionRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const notifyUsersById = typeof helpers.notifyUsersById === 'function' ? helpers.notifyUsersById : async () => {};
  const cleanupPostAssociations = typeof helpers.cleanupPostAssociations === 'function'
    ? helpers.cleanupPostAssociations
    : async () => {};
  const clearSearchCache = typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : null;

  app.post('/api/admin/post-reports/:id/review', isAdmin, async (req, res) => {
    return handleAdminPostReviewActionRequest({
      pool,
      req,
      res,
      cleanupPostAssociations,
      notifyUsersById,
      clearSearchCache
    });
  });
}

module.exports = registerAdminPostReviewActionRoutes;
