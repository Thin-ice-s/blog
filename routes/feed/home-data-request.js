const { buildFeedAccessState } = require('./feed-access');

function buildHomeFeedRequestState(req, context) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const siteSettings = context.loadSettings();
  const pageSize = siteSettings.site?.pageSize || 9;
  const { accessJoinSql, accessWhereSql, cacheKey } = buildFeedAccessState(req, context, true);
  const adPlacements = context.getAdPlacements(siteSettings, context.createDefaultAdPlacements);

  return {
    page,
    pageSize,
    siteSettings,
    accessJoinSql,
    accessWhereSql,
    cacheKey,
    adPlacements
  };
}

module.exports = {
  buildHomeFeedRequestState
};
