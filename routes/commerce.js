// 商务/积分路由聚合入口：钱包、充值、VIP、购买和兑换统一装配
const registerCommercePageRoutes = require('./commerce/pages');
const registerCommerceRechargeRoutes = require('./commerce/recharge');
const registerCommerceVipRoutes = require('./commerce/vip');
const registerCommercePurchaseRoutes = require('./commerce/purchase');
const registerCommerceRedeemRoutes = require('./commerce/redeem');
const registerCoinExchangeRoute = require('./commerce/coin-exchange');

function registerCommerceRoutes(app, pool, helpers = {}) {
  // 支付和兑换流程都留给更细的子文件处理
  registerCommercePageRoutes(app, pool, helpers);
  registerCommerceRechargeRoutes(app, pool, helpers);
  registerCommerceVipRoutes(app, pool, helpers);
  registerCommercePurchaseRoutes(app, pool, helpers);
  registerCommerceRedeemRoutes(app, pool, helpers);
  registerCoinExchangeRoute(app, pool, helpers);
}

module.exports = registerCommerceRoutes;
