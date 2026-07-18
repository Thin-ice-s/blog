const {
  loadRedeemCodeForUpdate,
  loadRedeemUsageCount,
  loadRedeemUserForUpdate
} = require('./redeem-helpers');

async function validateRedeemCodeTransaction(connection, userId, codeValue) {
  const code = await loadRedeemCodeForUpdate(connection, codeValue);
  if (!code) {
    return { ok: false, message: '兑换码不存在或已停用' };
  }

  if (Number(code.used_count || 0) >= Number(code.max_uses || 0)) {
    return { ok: false, message: '兑换码已达使用上限' };
  }

  const usedCount = await loadRedeemUsageCount(connection, code.id, userId);
  if (usedCount >= Number(code.max_per_user || 0)) {
    return { ok: false, message: '每个用户最多可使用此兑换码 ' + code.max_per_user + ' 次' };
  }

  const rewardType = String(code.reward_type || 'exp').toLowerCase();
  const rewardValue = Number(code.reward_value || code.exp_value || 0);
  if (!['exp', 'points', 'vip'].includes(rewardType)) {
    return { ok: false, message: '兑换码奖励类型无效' };
  }
  if (rewardValue < 1) {
    return { ok: false, message: '兑换码奖励数值无效' };
  }

  const user = await loadRedeemUserForUpdate(connection, userId);
  if (!user) {
    return { ok: false, message: '用户不存在' };
  }

  return {
    ok: true,
    code: { ...code, reward_type: rewardType, reward_value: rewardValue },
    user
  };
}

module.exports = {
  validateRedeemCodeTransaction
};
