function handleAdminSettingsGet(res, loadSettings) {
  try {
    return res.json({ success: true, settings: loadSettings() });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load settings' });
  }
}

module.exports = {
  handleAdminSettingsGet
};
