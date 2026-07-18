function createCommerceContextBase(helpers = {}) {
  return {
    loadSettings: typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({}),
    clearSearchCache: typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : null,
    isVipMembershipActive: typeof helpers.isVipMembershipActive === 'function'
      ? helpers.isVipMembershipActive
      : (user = null) => Boolean(user && user.is_vip),
    getVipExpireDateValue: typeof helpers.getVipExpireDateValue === 'function'
      ? helpers.getVipExpireDateValue
      : (user = null) => (user && user.vip_expires_at ? new Date(user.vip_expires_at) : null)
  };
}

module.exports = {
  createCommerceContextBase
};
