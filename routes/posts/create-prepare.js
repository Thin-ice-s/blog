const { createPostContext } = require('./shared');
const {
  normalizePostCreateDraftBody,
  buildPostCreateDraftReviewState,
  resolvePostCreateModerationSettings
} = require('./create-prepare-state');

async function preparePostCreateSubmission(pool, req, helpers = {}) {
  const {
    validatePostDraftInput,
    getForbiddenWordList,
    detectForbiddenWords,
    getReviewDeadline
  } = createPostContext(helpers);

  const draft = normalizePostCreateDraftBody(req.body);
  const validation = validatePostDraftInput({
    title: draft.title,
    blocks: draft.blocks,
    coverImage: draft.coverImage,
    categoryId: draft.categoryId,
    accessConfig: {
      accessType: draft.accessType,
      vipLevelRequired: draft.vipLevelRequired,
      purchasePrice: draft.purchasePrice
    },
    requireCover: true
  });

  if (!validation.ok) {
    return { ok: false, message: validation.message };
  }

  const forbiddenWords = await getForbiddenWordList(pool);
  return buildPostCreateDraftReviewState(
    draft,
    validation,
    forbiddenWords,
    detectForbiddenWords,
    getReviewDeadline,
    resolvePostCreateModerationSettings(helpers)
  );
}

module.exports = {
  preparePostCreateSubmission
};
