const { buildPostContextCoreFromHelpers } = require('./shared-post-context-build-core');
const { buildPostContextCategoryFromHelpers } = require('./shared-post-context-build-category');
const { buildPostContextDisplayFromHelpers } = require('./shared-post-context-build-display');
const { buildPostContextAccessFromHelpers } = require('./shared-post-context-build-access');

function buildPostContextFromHelpers(helpers = {}, defaults = {}) {
  return Object.assign(
    {},
    buildPostContextCoreFromHelpers(helpers, defaults),
    buildPostContextCategoryFromHelpers(helpers, defaults),
    buildPostContextDisplayFromHelpers(helpers, defaults),
    buildPostContextAccessFromHelpers(helpers, defaults)
  );
}

module.exports = {
  buildPostContextFromHelpers
};
