const registerMessagesCountRoute = require('./messages-count');
const registerMessagesConversationRoute = require('./messages-conversation');
const registerMessagesListRoute = require('./messages-list');
const registerMessagesSendRoute = require('./messages-send');
const registerMessagesReadRoute = require('./messages-read');

function registerSocialMessageRoutes(app, pool, helpers = {}) {
  registerMessagesCountRoute(app, pool, helpers);
  registerMessagesConversationRoute(app, pool, helpers);
  registerMessagesListRoute(app, pool, helpers);
  registerMessagesSendRoute(app, pool, helpers);
  registerMessagesReadRoute(app, pool, helpers);
}

module.exports = registerSocialMessageRoutes;
