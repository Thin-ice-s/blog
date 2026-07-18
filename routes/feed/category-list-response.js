const { getDefaultCategory } = require('./shared');

function buildCategoryListPageProps(overview, context) {
  const totalPages = Math.max(1, Math.ceil((overview.currentPosts || 0) / overview.pageSize));

  return {
    title: 'Category Overview',
    categories: overview.categories || [],
    totalPosts: overview.totalPosts || 0,
    currentPosts: overview.currentPosts || 0,
    selectedCategory: overview.selectedCategory,
    selectedCategoryId: overview.categoryId,
    sort: overview.sort,
    currentPage: overview.page,
    totalPages,
    posts: context.decoratePostCovers(overview.postsRows || []),
    randomPosts: overview.randomPosts || [],
    recommendedUsers: overview.recommendedUsersRows || [],
    adPlacements: overview.adPlacements
  };
}

function buildCategoryListFallbackProps() {
  return {
    title: 'Category Overview',
    categories: [],
    totalPosts: 0,
    currentPosts: 0,
    selectedCategory: getDefaultCategory(),
    selectedCategoryId: 'all',
    sort: 'all',
    currentPage: 1,
    totalPages: 1,
    posts: [],
    randomPosts: [],
    recommendedUsers: [],
    adPlacements: {}
  };
}

module.exports = {
  buildCategoryListPageProps,
  buildCategoryListFallbackProps
};
