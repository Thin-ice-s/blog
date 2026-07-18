function createSocialContext(helpers = {}) {
  return {
    clearSearchCache: typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : null,
    getPublicPostWhere: typeof helpers.getPublicPostWhere === 'function'
      ? helpers.getPublicPostWhere
      : (alias = 'p') => `${alias}.status = 'published' AND ${alias}.review_status = 'approved'`,
    getApiPostAccessContext: typeof helpers.getApiPostAccessContext === 'function'
      ? helpers.getApiPostAccessContext
      : async () => ({ ok: false, status: 500, message: '帖子访问校验不可用' }),
    enrichNotifications: typeof helpers.enrichNotifications === 'function'
      ? helpers.enrichNotifications
      : (notifications) => notifications || []
  };
}

module.exports = {
  createSocialContext
};
