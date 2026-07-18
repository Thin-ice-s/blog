const { createProfileContext } = require('./shared');
const { renderPublicProfilePage } = require('./public-profile');
const { loadProfileAccountSummary } = require('./account-summary');
const registerProfileSettingsPageRoute = require('./settings-page');
const registerProfileSettingsDataRoute = require('./settings-data');

function registerProfileAccountRoutes(app, pool, helpers = {}) {
  createProfileContext(helpers);

  app.get('/profile/:id(\\d+)', async (req, res) => {
    return renderPublicProfilePage(pool, req, res, req.params.id);
  });

  app.get('/profile', async (req, res) => {
    const viewer = req.session.user || null;
    const requestedId = Number.parseInt(req.query.id, 10);
    const hasPublicTarget = Number.isInteger(requestedId) && requestedId > 0;

    if (hasPublicTarget) {
      return renderPublicProfilePage(pool, req, res, requestedId);
    }

    if (!viewer) {
      return res.redirect('/login');
    }

    try {
      const profileView = await loadProfileAccountSummary(pool, viewer.id);
      if (profileView.notFound) {
        return res.status(404).render('error', {
          statusCode: 404,
          message: 'Current profile data was not found',
          hint: 'Please try logging in again or refreshing the page.',
          backUrl: '/',
          backText: 'Back to home'
        });
      }

      res.render('profile', {
        title: 'Profile',
        ...profileView,
        profileView
      });
    } catch (err) {
      console.error('Failed to load profile:', err.message);
      res.status(500).render('error', { message: 'Failed to load profile' });
    }
  });

  registerProfileSettingsPageRoute(app, pool, helpers);
  registerProfileSettingsDataRoute(app, pool, helpers);
}

module.exports = registerProfileAccountRoutes;
