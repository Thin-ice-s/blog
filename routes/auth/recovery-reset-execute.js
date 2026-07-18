const { loadRecoveryResetUser } = require('./recovery-reset-load');
const { updateRecoveryResetPassword } = require('./recovery-reset-write');

async function executeRecoveryReset(pool, hashSecretValue, verifySecretValue, request) {
  const userResult = await loadRecoveryResetUser(pool, request.userId);
  if (!userResult.ok) {
    return userResult;
  }

  const matched = await verifySecretValue(request.securityAnswer, userResult.user.security_answer);
  if (!matched) {
    return { ok: false, message: '密保答案不正确' };
  }

  await updateRecoveryResetPassword(pool, hashSecretValue, request.userId, request.newPassword);
  return { ok: true, message: '密码重置成功，请重新登录' };
}

module.exports = {
  executeRecoveryReset
};
