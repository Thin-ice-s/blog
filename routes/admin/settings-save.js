function handleAdminSettingsSave(req, res, loadSettings, saveSettings) {
  try {
    saveSettings(req.body || {});
    return res.json({ success: true, message: 'Settings saved', settings: loadSettings() });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to save settings' });
  }
}

module.exports = {
  handleAdminSettingsSave
};
