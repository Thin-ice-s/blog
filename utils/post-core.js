const mediaUtils = require('./media');

function resolvePostCoverImage(blocks, coverImage) {
  const explicitCover = String(coverImage || '').trim();
  const derivedCover = mediaUtils.deriveCoverImageFromBlocks(blocks) || '';
  if (mediaUtils.isRenderableMediaUrl(explicitCover)) {
    return explicitCover;
  }
  if (mediaUtils.isRenderableMediaUrl(derivedCover)) {
    return derivedCover;
  }
  return '';
}

function normalizePostAccessType(raw) {
  const value = String(raw || '').toLowerCase();
  return ['public', 'vip', 'paid'].includes(value) ? value : 'public';
}

function normalizePostAccessConfig(config = {}) {
  return {
    accessType: normalizePostAccessType(config.accessType),
    vipLevelRequired: Math.max(0, parseInt(config.vipLevelRequired, 10) || 0),
    purchasePrice: Math.max(0, parseInt(config.purchasePrice, 10) || 0)
  };
}

function extractFirstBlockText(blocks, type) {
  if (!Array.isArray(blocks)) return '';
  const block = blocks.find(item => item && item.type === type);
  return String(block && block.content || '').trim();
}

function validatePostDraftInput({ title, blocks, coverImage, categoryId, accessConfig, requireCover = true }) {
  const normalizedTitle = String(title || '').trim();
  const normalizedCategoryId = String(categoryId || '').trim();
  const normalizedCover = String(coverImage || '').trim();
  const moduleList = Array.isArray(blocks) ? blocks : [];
  const titleBlockText = extractFirstBlockText(moduleList, 'title');
  const textBlockContent = extractFirstBlockText(moduleList, 'text');
  const normalizedAccess = normalizePostAccessConfig(accessConfig);

  if (!normalizedTitle || normalizedTitle.length < 5 || normalizedTitle.length > 100) {
    return { ok: false, message: '标题需要 5-100 个字符' };
  }

  if (!normalizedCategoryId) {
    return { ok: false, message: '请选择分类' };
  }

  if (requireCover && !normalizedCover) {
    return { ok: false, message: '请先上传封面图' };
  }

  if (!moduleList.length) {
    return { ok: false, message: '请至少添加一个模块' };
  }

  if (!titleBlockText) {
    return { ok: false, message: '第一个标题模块不能为空' };
  }

  if (textBlockContent.length < 50) {
    return { ok: false, message: '第一个文本模块至少需要 50 字' };
  }

  if (normalizedAccess.accessType === 'vip' && normalizedAccess.vipLevelRequired < 1) {
    return { ok: false, message: 'VIP 可见需要填写等级要求' };
  }

  if (normalizedAccess.accessType === 'paid' && normalizedAccess.purchasePrice < 1) {
    return { ok: false, message: '付费可见需要填写积分价格' };
  }

  return { ok: true, accessConfig: normalizedAccess };
}

function decoratePostCover(post) {
  if (!post || typeof post !== 'object') return post;
  return {
    ...post,
    cover_image: resolvePostCoverImage(post.blocks, post.cover_image),
  };
}

function decoratePostCovers(posts) {
  if (!Array.isArray(posts)) return [];
  return posts.map(decoratePostCover);
}

module.exports = {
  resolvePostCoverImage,
  normalizePostAccessType,
  normalizePostAccessConfig,
  extractFirstBlockText,
  validatePostDraftInput,
  decoratePostCover,
  decoratePostCovers,
};
