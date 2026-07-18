const registerAuthRecoveryQuestionRoute = require('./recovery-question');
const registerAuthRecoveryResetRoute = require('./recovery-reset');

function registerAuthRecoveryRoutes(app, pool, helpers = {}) {
  registerAuthRecoveryQuestionRoute(app, pool, helpers);
  registerAuthRecoveryResetRoute(app, pool, helpers);
}

module.exports = registerAuthRecoveryRoutes;
