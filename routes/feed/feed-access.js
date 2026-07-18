function buildFeedAccessState(req, context, includeCategoryJoin = true) {
  const accessParts = context.buildAccessiblePostQueryParts(req.session.user, { includeCategoryJoin });
  const accessJoinSql = context.inlineNumericSql(accessParts.joinSql, accessParts.params);
  const accessWhereSql = context.inlineNumericSql(accessParts.whereSql, accessParts.params);
  const scopeKey = context.buildAccessScopeKey(req.session.user);
  return {
    accessJoinSql,
    accessWhereSql,
    scopeKey,
    cacheKey: (...parts) => context.buildCacheKey([scopeKey, ...parts])
  };
}

module.exports = {
  buildFeedAccessState
};
