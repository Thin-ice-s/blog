function createPostLoginGuard(helpers = {}) {
  if (typeof helpers.isLogin === 'function') {
    return helpers.isLogin;
  }
  return (req, res, next) => {
    if (req.session && req.session.user) return next();
    return res.redirect('/login');
  };
}

module.exports = {
  createPostLoginGuard
};
