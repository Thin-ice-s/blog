function buildCategoryOverviewResult(state) {
  return {
    page: state.page,
    pageSize: state.pageSize,
    sort: state.sort,
    categoryId: state.categoryId,
    selectedCategory: state.selectedCategory,
    totalPosts: state.totalPosts,
    categories: state.categories,
    currentPosts: state.currentPosts,
    postsRows: state.postsRows,
    randomPosts: state.randomPosts,
    recommendedUsersRows: state.recommendedUsersRows,
    adPlacements: state.adPlacements
  };
}

module.exports = {
  buildCategoryOverviewResult
};
