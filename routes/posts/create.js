const { createPostLoginGuard } = require('./shared');
const { preparePostCreateSubmission } = require('./create-prepare');
const { persistPostCreateSubmission } = require('./create-persist');

function registerPostCreateRoute(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);

  app.post('/api/posts', isLogin, async (req, res) => {
    try {
      const prepared = await preparePostCreateSubmission(pool, req, helpers);
      if (!prepared.ok) {
        return res.json({ success: false, message: prepared.message });
      }

      const result = await persistPostCreateSubmission(pool, req, helpers, prepared);
      return res.json(result);
    } catch (err) {
      console.error('创建帖子失败:', err.message);
      res.status(500).json({ success: false, message: '创建失败' });
    }
  });
}

module.exports = registerPostCreateRoute;
