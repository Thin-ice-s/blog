function createFeedContextQueries(helpers = {}) {
  return {
    buildAccessiblePostQueryParts: typeof helpers.buildAccessiblePostQueryParts === 'function'
      ? helpers.buildAccessiblePostQueryParts
      : () => ({ joinSql: '', whereSql: '1=1', params: [] }),
    loadShuffledPosts: typeof helpers.loadShuffledPosts === 'function'
      ? helpers.loadShuffledPosts
      : async () => [],
    getPostOrderClause: typeof helpers.getPostOrderClause === 'function'
      ? helpers.getPostOrderClause
      : () => 'p.created_at DESC',
    normalizePostSort: typeof helpers.normalizePostSort === 'function'
      ? helpers.normalizePostSort
      : (sort, fallback = 'latest') => String(sort || fallback),
    getPublicPostWhere: typeof helpers.getPublicPostWhere === 'function'
      ? helpers.getPublicPostWhere
      : (alias = 'p') => `${alias}.status = 'published' AND ${alias}.review_status = 'approved'`,
    buildAccessScopeKey: typeof helpers.buildAccessScopeKey === 'function'
      ? helpers.buildAccessScopeKey
      : () => 'public'
  };
}

module.exports = {
  createFeedContextQueries
};
