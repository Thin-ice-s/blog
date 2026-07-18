function normalizePostCreateDraftBody(body = {}) {
  const {
    title,
    blocks,
    content,
    categoryId,
    coverImage,
    accessType,
    vipLevelRequired,
    purchasePrice,
    applyPromo,
    promoPlatforms,
    promoDescription
  } = body;

  return {
    title: String(title || '').trim(),
    blocks: Array.isArray(blocks) ? blocks : [],
    content,
    categoryId: categoryId || null,
    coverImage: String(coverImage || '').trim(),
    accessType,
    vipLevelRequired,
    purchasePrice,
    applyPromo,
    promoPlatforms,
    promoDescription
  };
}

module.exports = {
  normalizePostCreateDraftBody
};
