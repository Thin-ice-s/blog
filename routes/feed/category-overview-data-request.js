const { getAdPlacements } = require('./shared');

function buildCategoryOverviewRequestState(req, context) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = 12;
  const categoryId = String(req.query.category || 'all').trim() || 'all';
  const sort = context.normalizePostSort(req.query.sort, 'all');
  const settings = context.loadSettings();
  const accessParts = context.buildAccessiblePostQueryParts(req.session.user, { includeCategoryJoin: true });
  const accessJoinSql = context.inlineNumericSql(accessParts.joinSql, accessParts.params);
  const accessWhereSql = context.inlineNumericSql(accessParts.whereSql, accessParts.params);
  const scopeKey = context.buildAccessScopeKey(req.session.user);
  const cacheKey = (...parts) => context.buildCacheKey(['categories-page', scopeKey, ...parts]);
  const adPlacements = getAdPlacements(settings, context.createDefaultAdPlacements);

  return {
    page,
    pageSize,
    categoryId,
    sort,
    accessJoinSql,
    accessWhereSql,
    cacheKey,
    adPlacements
  };
}

module.exports = {
  buildCategoryOverviewRequestState
};
