const { createLoginGuard, createCommerceContext } = require('./shared');
const { renderWalletPage } = require('./recharge-page-render');

function registerRechargePageRoutes(app, pool, helpers = {}) {
  const isLogin = createLoginGuard(helpers);
  const {
    loadSettings,
    isVipMembershipActive,
    getVipExpireDateValue
  } = createCommerceContext(helpers);

  app.get('/wallet', isLogin, async (req, res) => {
    try {
      await renderWalletPage({
        pool,
        req,
        res,
        loadSettings,
        isVipMembershipActive,
        getVipExpireDateValue,
        title: 'Wallet',
        focusRecharge: false
      });
    } catch (err) {
      console.error('[WALLET ROUTE] failed:', err && err.stack ? err.stack : err);
      res.status(500).render('error', { message: 'Failed to load wallet page' });
    }
  });

  app.get('/recharge', isLogin, async (req, res) => {
    try {
      await renderWalletPage({
        pool,
        req,
        res,
        loadSettings,
        isVipMembershipActive,
        getVipExpireDateValue,
        title: 'Recharge Center',
        focusRecharge: true
      });
    } catch (err) {
      console.error('[RECHARGE ROUTE] failed:', err && err.stack ? err.stack : err);
      res.status(500).render('error', { message: 'Failed to load recharge page' });
    }
  });
}

module.exports = registerRechargePageRoutes;
