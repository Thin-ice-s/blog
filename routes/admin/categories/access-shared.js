const { createAdminAuth } = require('../shared');

function createCategoryAccessHelpers(helpers = {}) {
  return {
    isAdmin: createAdminAuth(helpers)
  };
}

module.exports = {
  createCategoryAccessHelpers
};
