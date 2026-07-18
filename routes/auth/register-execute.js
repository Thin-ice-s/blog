const { checkRegisterAccountAvailability } = require('./register-check');
const { insertRegisterAccount } = require('./register-insert');

async function executeRegisterSubmission(pool, hashSecretValue, request) {
  const availability = await checkRegisterAccountAvailability(pool, request.email, request.phone);
  if (!availability.ok) {
    return availability;
  }

  const { validateInviteCode, consumeInviteCode, awardPoints } = require('../utils/invite-codes');

  let inviteData = null;
  if (request.inviteCode) {
    inviteData = await validateInviteCode(pool, request.inviteCode);
  }

  const result = await insertRegisterAccount(pool, hashSecretValue, request);
  if (!result.success) return result;

  if (inviteData && inviteData.ok && result.userId) {
    // 记录邀请关系
    try {
      await pool.query('UPDATE users SET invited_by = ? WHERE id = ?', [inviteData.inviterId, result.userId]);
    } catch (e) { console.warn('[INVITE] failed to set invited_by:', e.message); }

    // 发放积分给被邀请人
    try {
      await awardPoints(pool, result.userId, inviteData.rewardPoints, 'invite_register', '通过邀请码注册奖励积分');
    } catch (e) { console.warn('[INVITE] failed to award new user:', e.message); }

    // 发放积分给邀请人
    try {
      await awardPoints(pool, inviteData.inviterId, inviteData.inviterRewardPoints, 'invite_reward', '邀请新用户注册奖励积分');
    } catch (e) { console.warn('[INVITE] failed to award inviter:', e.message); }

    // 消耗邀请码次数
    try {
      await consumeInviteCode(pool, request.inviteCode);
    } catch (e) { console.warn('[INVITE] failed to consume invite code:', e.message); }
  }

  return result;
}

module.exports = {
  executeRegisterSubmission
};
