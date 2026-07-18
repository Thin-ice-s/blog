const { createAdminAuth } = require('./shared');

function registerAdminPaymentsPageRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);

  app.get('/admin/payments', isAdmin, (req, res) => {
    res.render('admin/payments', {
      title: '支付订单管理'
    });
  });
}

module.exports = registerAdminPaymentsPageRoute;
