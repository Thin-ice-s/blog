const { buildCategoryPageRequestState } = require('./category-page-data-request');
const { loadCategoryPageCategory } = require('./category-page-data-category');
const { loadCategoryPagePosts } = require('./category-page-data-posts');

module.exports = {
  buildCategoryPageRequestState,
  loadCategoryPageCategory,
  loadCategoryPagePosts
};
