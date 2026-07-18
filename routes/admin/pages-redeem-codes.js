const { createAdminPageHelpers } = require('./pages-shared');

function register(app, pool, helpers = {}) {
  const { isAdmin } = createAdminPageHelpers(helpers);
  app.get('/admin/redeem-codes', isAdmin, (req, res) => {
    res.redirect('/admin/app#/redeemCodes');
  });
}

module.exports = register;
