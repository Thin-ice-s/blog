const { buildModerationBanner } = require('./detail-queries');
const { canEditPostDetail } = require('./detail-data-edit-window');

function buildPostDetailState({
  accessState,
  post,
  blocks,
  surrounding,
  voteState,
  settings,
  shuffleAdSlotsByPriority,
  createDefaultAdPlacements
}) {
  return {
    post,
    postRecord: accessState.postRecord,
    viewer: accessState.viewer,
    blocks,
    surrounding,
    voteState,
    settings,
    canEdit: canEditPostDetail(accessState, settings),
    shuffleAdSlotsByPriority,
    createDefaultAdPlacements,
    moderationBanner: buildModerationBanner(post)
  };
}

module.exports = {
  buildPostDetailState
};
