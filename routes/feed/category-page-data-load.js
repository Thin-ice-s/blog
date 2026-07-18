const {
  buildCategoryPageRequestState,
  loadCategoryPageCategory,
  loadCategoryPagePosts
} = require('./category-page-data-queries');
const { buildCategoryPageWhereParts } = require('./category-page-data-where');
const { buildCategoryPageDataState } = require('./category-page-data-state');

async function loadCategoryPageState(pool, req, context) {
  const requestState = buildCategoryPageRequestState(req, context);
  const categoryResult = await loadCategoryPageCategory(
    pool,
    requestState.categoryId,
    req,
    context
  );

  if (categoryResult && categoryResult.notFound) {
    return { notFound: true };
  }

  if (categoryResult && categoryResult.forbidden) {
    return {
      forbidden: true,
      category: categoryResult.category,
      accessMeta: categoryResult.accessMeta,
      adPlacements: requestState.adPlacements
    };
  }

  const whereParts = buildCategoryPageWhereParts(requestState);

  const postsResult = await loadCategoryPagePosts(
    pool,
    context,
    requestState.accessJoinSql,
    whereParts.whereSql,
    whereParts.whereParams,
    requestState.sort,
    requestState.page,
    requestState.pageSize
  );

  return buildCategoryPageDataState(requestState, categoryResult, postsResult);
}

module.exports = {
  loadCategoryPageState
};
