const { persistPostCreateInsert } = require('./create-persist-insert');
const { sendPostCreateNotifications } = require('./create-persist-notify');
const { buildPostCreateResponse } = require('./create-persist-response');

async function persistPostCreateSubmission(pool, req, helpers = {}, prepared) {
  const result = await persistPostCreateInsert(pool, req, helpers, prepared);
  if (!result.success) {
    return result;
  }

  await sendPostCreateNotifications(pool, req, prepared, result.postId, helpers);
  return buildPostCreateResponse(prepared, result.postId);
}

module.exports = {
  persistPostCreateSubmission
};
