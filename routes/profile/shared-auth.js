function buildProfileAuthGuards(helpers = {}) {
  const isLogin = typeof helpers.isLogin === 'function'
    ? helpers.isLogin
    : (req, res, next) => {
      if (req.session && req.session.user) return next();
      return res.redirect('/login');
    };
  const isAdmin = typeof helpers.isAdmin === 'function'
    ? helpers.isAdmin
    : (req, res, next) => {
      if (req.session && req.session.user && req.session.user.role === 'admin') return next();
      return res.status(403).render('error', { message: '没有权限' });
    };

  return {
    isLogin,
    isAdmin
  };
}

module.exports = {
  buildProfileAuthGuards
};
