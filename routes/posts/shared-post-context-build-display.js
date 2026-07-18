function buildPostContextDisplayFromHelpers(helpers = {}, defaults = {}) {
  return {
    decoratePostCover: typeof helpers.decoratePostCover === 'function'
      ? helpers.decoratePostCover
      : defaults.decoratePostCover,
    shuffleAdSlotsByPriority: typeof helpers.shuffleAdSlotsByPriority === 'function'
      ? helpers.shuffleAdSlotsByPriority
      : defaults.shuffleAdSlotsByPriority,
    createDefaultAdPlacements: typeof helpers.createDefaultAdPlacements === 'function'
      ? helpers.createDefaultAdPlacements
      : defaults.createDefaultAdPlacements
  };
}

module.exports = {
  buildPostContextDisplayFromHelpers
};
