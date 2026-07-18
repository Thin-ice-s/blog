function normalizePostPurchaseRequest(rawPostId) {
  const postId = Number.parseInt(rawPostId, 10);
  if (!Number.isInteger(postId) || postId <= 0) {
    return { ok: false, status: 400, message: '帖子ID无效' };
  }

  return {
    ok: true,
    postId
  };
}

async function runPostPurchaseRequest(pool, {
  postId,
  userId,
  createPostPurchase,
  clearSearchCache
}) {
  const [rows] = await pool.query(
    'SELECT id, title, access_type, purchase_price FROM posts WHERE id = ? LIMIT 1',
    [postId]
  );
  if (!rows || rows.length === 0) {
    return { ok: false, status: 404, message: '帖子不存在' };
  }

  const post = rows[0];
  if (String(post.access_type || 'public') !== 'paid') {
    return { ok: false, status: 400, message: '该帖子不是付费内容' };
  }

  const paidPoints = Math.max(0, Number(post.purchase_price) || 0);
  if (paidPoints <= 0) {
    return { ok: false, status: 400, message: '当前帖子未设置购买价格' };
  }

  const result = createPostPurchase
    ? await createPostPurchase(pool, {
      userId,
      postId,
      paidPoints,
      paymentMethod: 'points',
      note: `网页购买帖子 ${post.title}`
    })
    : { alreadyPurchased: false };

  if (clearSearchCache) {
    clearSearchCache();
  }

  return {
    ok: true,
    response: {
      success: true,
      alreadyPurchased: !!result.alreadyPurchased,
      message: result.alreadyPurchased ? '你已经购买过该帖子' : '购买成功',
      orderNo: result.orderNo || null,
      paidPoints
    }
  };
}

module.exports = {
  normalizePostPurchaseRequest,
  runPostPurchaseRequest
};
