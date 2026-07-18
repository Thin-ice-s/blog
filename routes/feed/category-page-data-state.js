function buildCategoryPageDataState(requestState, categoryResult, postsResult) {
  return {
    page: requestState.page,
    pageSize: requestState.pageSize,
    sort: requestState.sort,
    categoryId: requestState.categoryId,
    category: categoryResult.category,
    postsRows: postsResult.postsRows,
    totalPosts: postsResult.totalPosts,
    totalPages: Math.max(1, Math.ceil(postsResult.totalPosts / requestState.pageSize)),
    adPlacements: requestState.adPlacements
  };
}

module.exports = {
  buildCategoryPageDataState
};
