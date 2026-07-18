const { createFeedContextBase } = require('./context-base');
const { createFeedContextQueries } = require('./context-queries');
const { createFeedContextDisplay } = require('./context-display');

function createFeedContext(helpers = {}) {
  return {
    ...createFeedContextBase(helpers),
    ...createFeedContextQueries(helpers),
    ...createFeedContextDisplay(helpers)
  };
}

module.exports = {
  createFeedContext
};
