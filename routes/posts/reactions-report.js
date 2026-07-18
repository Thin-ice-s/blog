const { createPostLoginGuard, createPostContext } = require('./shared');
const { parsePostId, loadPostReportPreparation } = require('./reactions-report-prepare');
const { submitPostReport } = require('./reactions-report-submit');

function registerPostReportRoute(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);
  const { getApiPostAccessContext } = createPostContext(helpers);

  app.post('/api/posts/:id/report', isLogin, async (req, res) => {
    try {
      const preparation = await loadPostReportPreparation(pool, req, getApiPostAccessContext);
      if (!preparation.ok) {
        return res.status(preparation.status).json({ success: false, message: preparation.message });
      }

      const result = await submitPostReport(pool, req, helpers, preparation);
      return res.status(result.status || 200).json(result.body);
    } catch (err) {
      console.error('举报帖子失败:', err && err.stack ? err.stack : err);
      return res.status(500).json({ success: false, message: err.message || '举报失败' });
    }
  });
}

module.exports = registerPostReportRoute;
