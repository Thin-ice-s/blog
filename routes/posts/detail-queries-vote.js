async function loadPostVoteState(helpers, postId, blocks, viewerId) {
  const pollService = helpers && helpers.pollService;
  if (pollService && typeof pollService.getPostVoteState === 'function') {
    return pollService.getPostVoteState(postId, blocks, viewerId).catch(() => ({ byKey: {}, byIndex: [], voteBlocks: [] }));
  }
  return { byKey: {}, byIndex: [], voteBlocks: [] };
}

module.exports = {
  loadPostVoteState
};
