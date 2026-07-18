const { createAdminAuth } = require('./shared');
const { handleAdminSettingsGet } = require('./settings-get');
const { handleAdminSettingsSave } = require('./settings-save');
const { handleAdminSettingsTestEmail } = require('./settings-test-email');

function registerAdminSettingsRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const loadSettings = typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({});
  const saveSettings = typeof helpers.saveSettings === 'function' ? helpers.saveSettings : () => {};
  const createTransporter = typeof helpers.createTransporter === 'function' ? helpers.createTransporter : () => null;

  app.get('/api/admin/settings', isAdmin, async (req, res) => {
    return handleAdminSettingsGet(res, loadSettings);
  });

  app.post('/api/admin/settings', isAdmin, async (req, res) => {
    return handleAdminSettingsSave(req, res, loadSettings, saveSettings);
  });

  app.post('/api/admin/test-email', isAdmin, async (req, res) => {
    return handleAdminSettingsTestEmail(req, res, loadSettings, createTransporter);
  });
}

module.exports = registerAdminSettingsRoutes;
