const { buildPostContextDefaults } = require('./shared-post-context-defaults');
const { buildPostContextFromHelpers } = require('./shared-post-context-build');

function createPostContext(helpers = {}) {
  return buildPostContextFromHelpers(helpers, buildPostContextDefaults());
}

module.exports = {
  createPostContext
};
