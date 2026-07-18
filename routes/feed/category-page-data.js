const { loadCategoryPageState } = require('./category-page-data-load');
const { buildCategoryPageResult } = require('./category-page-data-response');

async function loadCategoryPageData(pool, req, context) {
  const state = await loadCategoryPageState(pool, req, context);
  if (state.notFound) {
    return { notFound: true };
  }

  if (state.forbidden) {
    return {
      forbidden: true,
      category: state.category,
      accessMeta: state.accessMeta,
      adPlacements: state.adPlacements
    };
  }

  return buildCategoryPageResult(state);
}

module.exports = {
  loadCategoryPageData
};
