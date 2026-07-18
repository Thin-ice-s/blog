const { createFeedContext } = require('./shared');
const { normalizeFeedSearchRequest } = require('./search-request');
const { buildFeedSearchPageProps, buildFeedSearchErrorProps } = require('./search-response');

function registerFeedSearchRoute(app, pool, helpers = {}) {
  const { decoratePostCovers } = createFeedContext(helpers);

  app.get('/search', async (req, res) => {
    const request = normalizeFeedSearchRequest(req);
    if (request.redirectHome) {
      return res.redirect('/');
    }

    try {
      if (!app.searchService || typeof app.searchService.search !== 'function') {
        return res.status(503).render('error', { message: 'Search service is unavailable' });
      }

      const result = await app.searchService.search({
        q: request.query,
        page: request.page,
        type: request.type,
        user: req.session ? req.session.user : null
      });

      if (!result || !result.success) {
        return res.redirect('/');
      }

      return res.render('search', buildFeedSearchPageProps({
        query: request.query,
        type: request.type,
        page: request.page,
        result,
        decoratePostCovers
      }));
    } catch (err) {
      console.error('[SEARCH ROUTE] failed:', err && err.stack ? err.stack : err);
      return res.status(200).render('search', buildFeedSearchErrorProps({
        query: request.query,
        type: request.type,
        page: request.page
      }));
    }
  });
}

module.exports = registerFeedSearchRoute;
