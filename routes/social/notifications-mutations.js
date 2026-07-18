const registerNotificationReadMutationRoutes = require('./notifications-read');
const registerNotificationDeleteMutationRoutes = require('./notifications-delete');

function registerSocialNotificationMutationRoutes(app, pool, helpers = {}) {
  registerNotificationReadMutationRoutes(app, pool, helpers);
  registerNotificationDeleteMutationRoutes(app, pool, helpers);
}

module.exports = registerSocialNotificationMutationRoutes;
