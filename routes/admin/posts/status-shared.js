function createAdminPostGuard(helpers = {}) {
  if (typeof helpers.isAdmin === 'function') {
    return helpers.isAdmin;
  }

  return (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
      return next();
    }
    return res.status(403).render('error', { message: 'Forbidden' });
  };
}

function getClearSearchCache(helpers = {}) {
  return typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : null;
}

async function loadPostSummary(pool, postId) {
  const [rows] = await pool.query(
    'SELECT id, user_id, title FROM posts WHERE id = ? LIMIT 1',
    [postId]
  );
  return rows && rows[0] ? rows[0] : null;
}

module.exports = {
  createAdminPostGuard,
  getClearSearchCache,
  loadPostSummary
};
