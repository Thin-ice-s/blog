const { getDefaultCategory } = require('./shared');
const { loadSelectedCategory } = require('./category-overview-queries');

async function loadCategoryOverviewSelection(pool, req, context, requestState) {
  const selectedCategoryResult = await loadSelectedCategory(
    pool,
    requestState.categoryId,
    req,
    context,
    requestState.cacheKey
  );

  if (selectedCategoryResult && selectedCategoryResult.notFound) {
    return { notFound: true };
  }

  if (selectedCategoryResult && selectedCategoryResult.forbidden) {
    return {
      forbidden: true,
      category: selectedCategoryResult.category,
      accessMeta: selectedCategoryResult.accessMeta,
      adPlacements: requestState.adPlacements
    };
  }

  const selectedCategory = selectedCategoryResult.category || getDefaultCategory();
  const whereSql = requestState.categoryId !== 'all'
    ? requestState.accessWhereSql + ' AND p.category_id = ?'
    : requestState.accessWhereSql;
  const whereParams = requestState.categoryId !== 'all'
    ? [requestState.categoryId]
    : [];

  return {
    ok: true,
    selectedCategory,
    whereSql,
    whereParams
  };
}

module.exports = {
  loadCategoryOverviewSelection
};
