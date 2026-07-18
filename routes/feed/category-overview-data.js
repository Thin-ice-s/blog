const { loadCategoryOverviewState } = require('./category-overview-data-load');
const { buildCategoryOverviewResult } = require('./category-overview-data-response');

async function loadCategoryOverviewPage(pool, req, context) {
  const state = await loadCategoryOverviewState(pool, req, context);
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
  return buildCategoryOverviewResult(state);
}

module.exports = {
  loadCategoryOverviewPage
};
