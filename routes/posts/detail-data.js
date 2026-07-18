const { loadPostDetailState } = require('./detail-data-load');
const { buildPostDetailPageResult } = require('./detail-data-response');

async function loadPostDetailPage(pool, req, helpers = {}) {
  const state = await loadPostDetailState(pool, req, helpers);
  if (state.notFound) {
    return { notFound: true };
  }

  return buildPostDetailPageResult(state);
}

module.exports = {
  loadPostDetailPage
};
