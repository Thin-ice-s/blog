function normalizeRedeemCodeCreateRequest(body = {}) {
  const count = Math.min(100, Math.max(1, Number.parseInt(body.count, 10) || 1));
  const rewardType = String(body.rewardType || 'exp').toLowerCase().trim();
  const rewardValue = Math.max(1, Number.parseInt(body.rewardValue, 10) || 0);
  const maxUses = Math.max(1, Number.parseInt(body.maxUses, 10) || 1);
  const maxPerUser = Math.max(1, Number.parseInt(body.maxPerUser, 10) || 1);

  if (!['exp', 'points', 'vip'].includes(rewardType)) {
    return { ok: false, status: 400, message: '奖励类型无效，必须为 exp/points/vip' };
  }
  if (rewardValue < 1) {
    return { ok: false, status: 400, message: '奖励数值必须大于 0' };
  }

  return {
    ok: true,
    count,
    rewardType,
    rewardValue,
    maxUses,
    maxPerUser
  };
}

module.exports = {
  normalizeRedeemCodeCreateRequest
};
