const {
  extractPostCreatePlainText,
  buildPostCreateReviewState
} = require('./create-prepare-blocks');
const { reviewWithAi } = require('../../utils/ai-moderation');

async function buildPostCreateDraftReviewState(
  draft,
  validation,
  forbiddenWords,
  detectForbiddenWords,
  getReviewDeadline,
  settings = {}
) {
  const plainText = extractPostCreatePlainText(draft.blocks);
  const reviewState = buildPostCreateReviewState(draft.title, plainText, forbiddenWords, detectForbiddenWords);
  const aiResult = await reviewWithAi({
    settings,
    title: draft.title,
    content: plainText,
    forbiddenWords
  });

  const finalReviewStatus = aiResult && aiResult.action
    ? (aiResult.action === 'reject' ? 'rejected' : (aiResult.action === 'approve' ? 'approved' : 'pending'))
    : reviewState.reviewStatus;

  const finalReviewReason = aiResult && aiResult.reason
    ? aiResult.reason
    : reviewState.reviewReason;

  return {
    ok: true,
    title: draft.title,
    content: draft.content || plainText.substring(0, 200),
    blocks: draft.blocks,
    coverImage: draft.coverImage,
    categoryId: draft.categoryId,
    accessConfig: validation.accessConfig,
    reviewStatus: finalReviewStatus,
    reviewReason: finalReviewReason,
    reviewDeadline: finalReviewStatus === 'pending' ? getReviewDeadline() : null,
    reviewedAt: finalReviewStatus === 'rejected' ? new Date() : null,
    reviewedBy: finalReviewStatus === 'rejected' ? 0 : null,
    postStatus: finalReviewStatus === 'rejected' ? 'hidden' : 'published',
    applyPromo: Boolean(draft.applyPromo && draft.promoPlatforms && draft.promoDescription),
    promoPlatforms: draft.promoPlatforms,
    promoDescription: draft.promoDescription
  };
}

module.exports = {
  buildPostCreateDraftReviewState
};
