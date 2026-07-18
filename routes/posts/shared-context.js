const { createPostLoginGuard } = require('./shared-login');
const { createPostContext } = require('./shared-post-context');

module.exports = {
  createPostLoginGuard,
  createPostContext
};
