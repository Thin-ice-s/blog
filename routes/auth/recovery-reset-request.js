function normalizeRecoveryResetRequest(body = {}) {
  return {
    userId: String(body.userId || '').trim(),
    securityAnswer: String(body.securityAnswer || '').trim(),
    newPassword: String(body.newPassword || '')
  };
}

function validateRecoveryResetRequest(request) {
  if (!request.userId || !request.securityAnswer || !request.newPassword) {
    return { ok: false, message: '请填写完整信息' };
  }

  if (String(request.newPassword).length < 6) {
    return { ok: false, message: '新密码长度不能少于6位' };
  }

  return { ok: true };
}

module.exports = {
  normalizeRecoveryResetRequest,
  validateRecoveryResetRequest
};
