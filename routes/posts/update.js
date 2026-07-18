const { createPostContext } = require('./shared');
const { loadPostRecord } = require('./detail-queries');
const {
  normalizePostCreateDraftBody,
  buildPostCreateDraftReviewState,
  resolvePostCreateModerationSettings
} = require('./create-prepare-state');

async function preparePostUpdateSubmission(pool, req, helpers = {}) {
  const {
    validatePostDraftInput,
    getForbiddenWordList,
    detectForbiddenWords,
    getReviewDeadline
  } = createPostContext(helpers);

  const post = await loadPostRecord(pool, req.params.id);
  if (!post) {
    return { ok: false, status: 404, message: '帖子不存在' };
  }

  const viewer = req.session.user || null;
  const isAdminUser = Boolean(viewer && viewer.role === 'admin');
  const isOwner = Boolean(viewer && Number(viewer.id) === Number(post.user_id));
  if (!isAdminUser && !isOwner) {
    return { ok: false, status: 403, message: '没有编辑权限' };
  }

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
    return { ok: false, status: 400, message: validation.message };
  }

  const forbiddenWords = await getForbiddenWordList(pool);
  const prepared = await buildPostCreateDraftReviewState(
    draft,
    validation,
    forbiddenWords,
    detectForbiddenWords,
    getReviewDeadline,
    resolvePostCreateModerationSettings(helpers)
  );

  return {
    ok: true,
    post,
    prepared,
    isAdminUser
  };
}

async function persistPostUpdateSubmission(pool, req, helpers = {}, preparedResult) {
  const { clearSearchCache } = createPostContext(helpers);
  const { post, prepared, isAdminUser } = preparedResult;
  const userId = req.session.user.id;

  const reviewStatus = isAdminUser ? 'approved' : prepared.reviewStatus;
  const postStatus = isAdminUser
    ? 'published'
    : (prepared.reviewStatus === 'rejected' ? 'hidden' : 'published');

  await pool.query(
    'UPDATE posts SET title = ?, content = ?, blocks = ?, cover_image = ?, category_id = ?, access_type = ?, vip_level_required = ?, purchase_price = ?, status = ?, review_status = ?, review_reason = ?, reviewed_at = ?, reviewed_by = ?, review_deadline = ?, updated_at = NOW() WHERE id = ?',
    [
      prepared.title,
      prepared.content,
      JSON.stringify(prepared.blocks),
      prepared.coverImage,
      req.body.categoryId || prepared.categoryId || post.category_id,
      prepared.accessConfig.accessType,
      prepared.accessConfig.vipLevelRequired,
      prepared.accessConfig.purchasePrice,
      postStatus,
      reviewStatus,
      isAdminUser ? null : prepared.reviewReason,
      isAdminUser ? new Date() : prepared.reviewedAt,
      isAdminUser ? userId : prepared.reviewedBy,
      isAdminUser ? null : prepared.reviewDeadline,
      post.id
    ]
  );

  if (typeof clearSearchCache === 'function') clearSearchCache();

  return {
    success: true,
    postId: post.id,
    reviewStatus,
    reviewReason: isAdminUser ? null : prepared.reviewReason
  };
}

function registerPostUpdateRoute(app, pool, helpers = {}) {
  app.put('/api/posts/:id(\\d+)', async (req, res) => {
    try {
      const preparedResult = await preparePostUpdateSubmission(pool, req, helpers);

      if (!preparedResult.ok) {
        return res.status(preparedResult.status || 400).json({
          success: false,
          message: preparedResult.message
        });
      }

      const result = await persistPostUpdateSubmission(pool, req, helpers, preparedResult);
      return res.json(result);
    } catch (err) {
      console.error('[POST UPDATE] 保存修改失败:', err.message);
      return res.status(500).json({ success: false, message: '保存修改失败' });
    }
  });
}

module.exports = registerPostUpdateRoute;
