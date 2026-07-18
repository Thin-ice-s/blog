function buildPostContextAccessFromHelpers(helpers = {}, defaults = {}) {
  return {
    getApiPostAccessContext: typeof helpers.getApiPostAccessContext === 'function'
      ? helpers.getApiPostAccessContext
      : defaults.getApiPostAccessContext
  };
}

module.exports = {
  buildPostContextAccessFromHelpers
};
