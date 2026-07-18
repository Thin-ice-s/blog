function buildPostContextCoreFromHelpers(helpers = {}, defaults = {}) {
  return {
    loadSettings: typeof helpers.loadSettings === 'function' ? helpers.loadSettings : defaults.loadSettings,
    clearSearchCache: typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : defaults.clearSearchCache,
    validatePostDraftInput: typeof helpers.validatePostDraftInput === 'function'
      ? helpers.validatePostDraftInput
      : defaults.validatePostDraftInput,
    getForbiddenWordList: typeof helpers.getForbiddenWordList === 'function'
      ? helpers.getForbiddenWordList
      : defaults.getForbiddenWordList,
    detectForbiddenWords: typeof helpers.detectForbiddenWords === 'function'
      ? helpers.detectForbiddenWords
      : defaults.detectForbiddenWords,
    getReviewDeadline: typeof helpers.getReviewDeadline === 'function'
      ? helpers.getReviewDeadline
      : defaults.getReviewDeadline,
    notifyAdmins: typeof helpers.notifyAdmins === 'function'
      ? helpers.notifyAdmins
      : defaults.notifyAdmins,
    addExp: typeof helpers.addExp === 'function'
      ? helpers.addExp
      : defaults.addExp,
    getConfiguredExpReward: typeof helpers.getConfiguredExpReward === 'function'
      ? helpers.getConfiguredExpReward
      : defaults.getConfiguredExpReward,
    getConfiguredExpDailyLimit: typeof helpers.getConfiguredExpDailyLimit === 'function'
      ? helpers.getConfiguredExpDailyLimit
      : defaults.getConfiguredExpDailyLimit,
    isConfiguredExpEnabled: typeof helpers.isConfiguredExpEnabled === 'function'
      ? helpers.isConfiguredExpEnabled
      : defaults.isConfiguredExpEnabled
  };
}

module.exports = {
  buildPostContextCoreFromHelpers
};
