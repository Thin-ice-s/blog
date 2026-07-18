function createNotificationMutationHelpers(helpers = {}) {
  return {
    createLoginGuard: typeof helpers.createLoginGuard === 'function'
      ? helpers.createLoginGuard
      : null
  };
}

module.exports = {
  createNotificationMutationHelpers
};
