const registerSocialNotificationListRoutes = require('./notifications-list');
const registerSocialNotificationMutationRoutes = require('./notifications-mutations');

function registerSocialNotificationRoutes(app, pool, helpers = {}) {
  registerSocialNotificationListRoutes(app, pool, helpers);
  registerSocialNotificationMutationRoutes(app, pool, helpers);
}

module.exports = registerSocialNotificationRoutes;
