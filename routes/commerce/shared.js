// 商务公共上下文：钱包、充值、VIP 和兑换相关 helper 的统一出口
const { createLoginGuard } = require('./shared-login');
const { createCommerceContext } = require('./shared-context');

module.exports = {
  createLoginGuard,
  createCommerceContext
};
