function createFeedContextBase(helpers = {}) {
  return {
    loadSettings: typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({}),
    getCachedFragment: typeof helpers.getCachedFragment === 'function'
      ? helpers.getCachedFragment
      : async (_cacheKey, _ttlMs, loader) => loader(),
    inlineNumericSql: typeof helpers.inlineNumericSql === 'function'
      ? helpers.inlineNumericSql
      : (sql) => sql,
    buildCacheKey: typeof helpers.buildCacheKey === 'function'
      ? helpers.buildCacheKey
      : (parts = []) => String(parts.join(':'))
  };
}

module.exports = {
  createFeedContextBase
};
