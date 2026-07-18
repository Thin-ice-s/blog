function createAdminUserContext(helpers = {}) {
  const isAdmin = typeof helpers.isAdmin === 'function'
    ? helpers.isAdmin
    : (req, res, next) => {
      if (req.session && req.session.user && req.session.user.role === 'admin') return next();
      return res.status(403).render('error', { message: '没有权限' });
    };
  const hashSecretValue = typeof helpers.hashSecretValue === 'function' ? helpers.hashSecretValue : async (value) => String(value || '');
  const calculateLevel = typeof helpers.calculateLevel === 'function' ? helpers.calculateLevel : (exp) => Math.floor(Number(exp || 0) / 100) + 1;

  return { isAdmin, hashSecretValue, calculateLevel };
}

module.exports = { createAdminUserContext };
