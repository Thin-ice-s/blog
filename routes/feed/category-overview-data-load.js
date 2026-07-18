const {
  loadCategoryTotals
} = require('./category-overview-queries');
const {
  buildCategoryOverviewRequestState
} = require('./category-overview-data-request');
const {
  loadCategoryOverviewSelection
} = require('./category-overview-data-selection');

async function loadCategoryOverviewState(pool, req, context) {
  const requestState = buildCategoryOverviewRequestState(req, context);
  const selection = await loadCategoryOverviewSelection(pool, req, context, requestState);
  if (selection.notFound) {
    return { notFound: true };
  }
  if (selection.forbidden) {
    return selection;
  }

  const totals = await loadCategoryTotals(
    pool,
    context,
    requestState.accessJoinSql,
    requestState.accessWhereSql,
    selection.whereSql,
    selection.whereParams,
    requestState.cacheKey,
    requestState.categoryId,
    requestState.sort,
    requestState.page,
    requestState.pageSize,
    req
  );

  return {
    page: requestState.page,
    pageSize: requestState.pageSize,
    sort: requestState.sort,
    categoryId: requestState.categoryId,
    selectedCategory: selection.selectedCategory,
    totalPosts: totals.totalPosts,
    categories: totals.categories,
    currentPosts: totals.currentPosts,
    postsRows: totals.postsRows,
    randomPosts: totals.randomPosts,
    recommendedUsersRows: totals.recommendedUsersRows,
    adPlacements: requestState.adPlacements
  };
}

module.exports = {
  loadCategoryOverviewState
};
