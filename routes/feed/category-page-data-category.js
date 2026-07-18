const { getDefaultCategory, loadCategoryAccessDetails } = require('./shared');

async function loadCategoryPageCategory(pool, categoryId, req, context) {
  if (categoryId === 'all') {
    return { category: getDefaultCategory() };
  }

  return loadCategoryAccessDetails(
    pool,
    categoryId,
    req.session.user,
    context.loadCategoryAccessGrantSet,
    context.buildCategoryAccessMeta
  );
}

module.exports = {
  loadCategoryPageCategory
};
