const { createPostContext } = require('./shared');

async function sendPostCreateNotifications(pool, req, prepared, postId, helpers = {}) {
  const { notifyAdmins } = createPostContext(helpers);
  const displayName = req.session.user.nickname || req.session.user.username;

  if (prepared.reviewStatus === 'pending') {
    await notifyAdmins(
      pool,
      'post_review',
      `${displayName} 发布了一篇新帖子《${prepared.title}》，等待审核`,
      postId
    );
  } else if (prepared.reviewStatus === 'rejected') {
    await notifyAdmins(
      pool,
      'post_violation',
      `${displayName} 发布的帖子《${prepared.title}》命中违规词`,
      postId
    );
  }

  if (prepared.applyPromo) {
    await pool.query(
      'INSERT INTO promo_requests (user_id, platforms, description, status) VALUES (?, ?, ?, ?)',
      [req.session.user.id, prepared.promoPlatforms, prepared.promoDescription, 'pending']
    );
    await notifyAdmins(
      pool,
      'promo_request',
      `${displayName} 提交了帖子宣推广申请`,
      postId
    );
  }
}

module.exports = {
  sendPostCreateNotifications
};
