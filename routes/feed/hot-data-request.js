function buildHotFeedRequestState(req, context) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = 12;
  const sort = context.normalizePostSort(req.query.sort, 'hot');
  const hotAccessParts = context.buildAccessiblePostQueryParts(req.session.user, { includeCategoryJoin: true });
  const hotJoinSqlWithCategory = context.inlineNumericSql(hotAccessParts.joinSql, hotAccessParts.params);
  const hotWhereSqlWithCategory = context.inlineNumericSql(hotAccessParts.whereSql, hotAccessParts.params);
  const settings = context.loadSettings();
  const adPlacements = context.getAdPlacements(settings, context.createDefaultAdPlacements);
  const scopeKey = context.buildAccessScopeKey(req.session.user);

  return {
    page,
    pageSize,
    sort,
    hotJoinSqlWithCategory,
    hotWhereSqlWithCategory,
    adPlacements,
    scopeKey
  };
}

module.exports = {
  buildHotFeedRequestState
};
