const { parsePostBlocks, buildModerationBanner, loadPostRecord } = require('./detail-queries-base');
const { loadPostDetailSurroundings } = require('./detail-queries-surroundings');
const { loadPostVoteState } = require('./detail-queries-vote');

module.exports = {
  parsePostBlocks,
  buildModerationBanner,
  loadPostRecord,
  loadPostDetailSurroundings,
  loadPostVoteState
};
