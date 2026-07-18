function buildCategoryPageResult(state) {
  return {
    page: state.page,
    pageSize: state.pageSize,
    sort: state.sort,
    categoryId: state.categoryId,
    category: state.category,
    postsRows: state.postsRows,
    totalPosts: state.totalPosts,
    totalPages: state.totalPages,
    adPlacements: state.adPlacements
  };
}

module.exports = {
  buildCategoryPageResult
};
