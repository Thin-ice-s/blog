const { createAuthContext } = require('./shared');

function createRecoveryHelpers(helpers = {}) {
  const { verifySecretValue, hashSecretValue } = createAuthContext(helpers);
  return {
    verifySecretValue,
    hashSecretValue
  };
}

module.exports = {
  createRecoveryHelpers
};
