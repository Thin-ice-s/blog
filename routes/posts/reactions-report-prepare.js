const { loadPostForInteraction, parsePostId } = require('./interaction');

async function loadPostReportPreparation(pool, req, getApiPostAccessContext) {
  const postId = parsePostId(req.params.id);
  if (!postId) {
    return { ok: false, status: 400, message: '帖子ID无效' };
  }

  const reason = String(req.body && req.body.reason || '').trim();
  if (!reason) {
    return { ok: false, status: 400, message: '请输入举报原因' };
  }

  const access = await loadPostForInteraction(pool, getApiPostAccessContext, postId, req.session.user || null);
  if (!access.ok) {
    return { ok: false, status: access.status || 403, message: access.message || '无权操作' };
  }

  return {
    ok: true,
    postId,
    reason
  };
}

module.exports = {
  loadPostReportPreparation
};
