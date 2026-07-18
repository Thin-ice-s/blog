function buildProfileSettingsHelpers(helpers = {}) {
  const clearSearchCache = typeof helpers.clearSearchCache === 'function' ? helpers.clearSearchCache : null;
  const loadSettings = typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({});
  const saveSettings = typeof helpers.saveSettings === 'function' ? helpers.saveSettings : () => {};

  return {
    clearSearchCache,
    loadSettings,
    saveSettings
  };
}

module.exports = {
  buildProfileSettingsHelpers
};
