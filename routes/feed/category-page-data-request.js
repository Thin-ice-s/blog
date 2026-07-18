const { getAdPlacements } = require('./shared');

function buildCategoryPageRequestState(req, context) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = 12;
  const categoryId = String(req.params.id || 'all').trim() || 'all';
  const sort = context.normalizePostSort(req.query.sort, categoryId === 'all' ? 'all' : 'latest');
  const settings = context.loadSettings();
  const accessParts = context.buildAccessiblePostQueryParts(req.session.user, { includeCategoryJoin: true });
  const accessJoinSql = context.inlineNumericSql(accessParts.joinSql, accessParts.params);
  const accessWhereSql = context.inlineNumericSql(accessParts.whereSql, accessParts.params);
  const adPlacements = getAdPlacements(settings, context.createDefaultAdPlacements);

  return {
    page,
    pageSize,
    categoryId,
    sort,
    accessJoinSql,
    accessWhereSql,
    adPlacements
  };
}

module.exports = {
  buildCategoryPageRequestState
};
