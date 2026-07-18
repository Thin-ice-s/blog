const { createPostContext } = require('./shared');
const { loadPostDetailSurroundings, loadPostVoteState } = require('./detail-queries');
const { loadPostDetailAccessState } = require('./detail-data-access');
const { buildPostDetailContent } = require('./detail-data-post');
const { buildPostDetailState } = require('./detail-data-state');

async function loadPostDetailState(pool, req, helpers = {}) {
  const {
    loadSettings,
    decoratePostCover,
    shuffleAdSlotsByPriority,
    createDefaultAdPlacements
  } = createPostContext(helpers);

  const accessState = await loadPostDetailAccessState(pool, req);
  if (accessState.notFound) {
    return { notFound: true };
  }

  const settings = loadSettings();
  const content = buildPostDetailContent(accessState, decoratePostCover);
  const surrounding = await loadPostDetailSurroundings(pool, req.params.id, accessState.viewer ? accessState.viewer.id : null);
  const voteState = await loadPostVoteState(
    helpers,
    accessState.postRecord.id,
    content.blocks,
    accessState.viewer ? accessState.viewer.id : null
  );

  return buildPostDetailState({
    accessState,
    post: content.post,
    blocks: content.blocks,
    surrounding,
    voteState,
    settings,
    shuffleAdSlotsByPriority,
    createDefaultAdPlacements
  });
}

module.exports = {
  loadPostDetailState
};
