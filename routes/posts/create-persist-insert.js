const { createPostContext } = require('./shared');

async function persistPostCreateInsert(pool, req, helpers = {}, prepared) {
  const { clearSearchCache } = createPostContext(helpers);
  const userId = req.session.user.id;

  const [result] = await pool.query(
    'INSERT INTO posts (' +
      'title, content, blocks, cover_image, user_id, category_id, ' +
      'access_type, vip_level_required, purchase_price, ' +
      'status, review_status, review_reason, reviewed_at, reviewed_by, review_deadline, exp_awarded, created_at' +
    ') VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
    [
      prepared.title,
      prepared.content,
      JSON.stringify(prepared.blocks),
      prepared.coverImage,
      userId,
      prepared.categoryId,
      prepared.accessConfig.accessType,
      prepared.accessConfig.vipLevelRequired,
      prepared.accessConfig.purchasePrice,
      prepared.postStatus,
      prepared.reviewStatus,
      prepared.reviewReason,
      prepared.reviewedAt,
      prepared.reviewedBy,
      prepared.reviewDeadline,
      0
    ]
  );

  if (typeof clearSearchCache === 'function') clearSearchCache();

  return {
    success: true,
    postId: result.insertId
  };
}

module.exports = {
  persistPostCreateInsert
};
