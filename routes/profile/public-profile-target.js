function normalizePublicProfileTargetId(requestedId) {
  const targetId = Number.parseInt(requestedId, 10);
  return Number.isInteger(targetId) && targetId > 0 ? targetId : null;
}

function buildPublicProfileNotFoundPayload() {
  return {
    statusCode: 404,
    message: '未找到该用户的公开主页',
    hint: '你可以返回首页或换一个用户再试。',
    backUrl: '/',
    backText: '返回首页'
  };
}

module.exports = {
  normalizePublicProfileTargetId,
  buildPublicProfileNotFoundPayload
};
