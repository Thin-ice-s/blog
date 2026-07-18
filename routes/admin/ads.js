const registerAdminAdGetRoute = require('./ads-get');
const registerAdminAdSaveRoute = require('./ads-save');

function registerAdminAdRoutes(app, pool, helpers = {}) {
  registerAdminAdGetRoute(app, pool, helpers);
  registerAdminAdSaveRoute(app, pool, helpers);
}

module.exports = registerAdminAdRoutes;
