const { normalizePostCreateDraftBody } = require('./create-prepare-request');
const { buildPostCreateDraftReviewState } = require('./create-prepare-review');

function resolvePostCreateModerationSettings(helpers = {}) {
  if (typeof helpers.loadSettings === 'function') {
    return helpers.loadSettings();
  }

  return helpers.siteSettings || helpers.settings || {};
}

module.exports = {
  normalizePostCreateDraftBody,
  buildPostCreateDraftReviewState,
  resolvePostCreateModerationSettings
};
