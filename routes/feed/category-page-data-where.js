function buildCategoryPageWhereParts(requestState) {
  const whereSql = requestState.categoryId !== 'all'
    ? requestState.accessWhereSql + ' AND p.category_id = ?'
    : requestState.accessWhereSql;
  const whereParams = requestState.categoryId !== 'all'
    ? [requestState.categoryId]
    : [];

  return {
    whereSql,
    whereParams
  };
}

module.exports = {
  buildCategoryPageWhereParts
};
