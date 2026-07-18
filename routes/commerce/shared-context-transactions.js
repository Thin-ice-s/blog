function createCommerceContextTransactions(helpers = {}) {
  return {
    createPointRecharge: typeof helpers.createPointRecharge === 'function'
      ? helpers.createPointRecharge
      : null,
    extendUserVipMembership: typeof helpers.extendUserVipMembership === 'function'
      ? helpers.extendUserVipMembership
      : null,
    createPostPurchase: typeof helpers.createPostPurchase === 'function'
      ? helpers.createPostPurchase
      : null,
    addOriginalCoins: typeof helpers.addOriginalCoins === 'function'
      ? helpers.addOriginalCoins
      : null,
    getOriginalCoinBalance: typeof helpers.getOriginalCoinBalance === 'function'
      ? helpers.getOriginalCoinBalance
      : null,
    getOriginalCoinLogs: typeof helpers.getOriginalCoinLogs === 'function'
      ? helpers.getOriginalCoinLogs
      : null
  };
}

module.exports = {
  createCommerceContextTransactions
};
