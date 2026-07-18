const { createAdminUserContext } = require('./shared');

function createCredentialHelpers(helpers = {}) {
  const { isAdmin, hashSecretValue } = createAdminUserContext(helpers);
  return {
    isAdmin,
    hashSecretValue
  };
}

module.exports = {
  createCredentialHelpers
};
