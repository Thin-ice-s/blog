function createRedeemLoginGuard(helpers = {}) {
  if (typeof helpers.isLogin === 'function') {
    return helpers.isLogin;
  }
  return (req, res, next) => {
    if (req.session && req.session.user) return next();
    return res.redirect('/login');
  };
}

function calculateRedeemLevel(helpers = {}) {
  return typeof helpers.calculateLevel === 'function'
    ? helpers.calculateLevel
    : (exp) => Math.floor(Number(exp || 0) / 100) + 1;
}

module.exports = {
  createRedeemLoginGuard,
  calculateRedeemLevel
};
