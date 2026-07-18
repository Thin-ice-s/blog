const { validateInviteCode } = require('../../utils/invite-codes');
function normalizeRegisterRequest(body = {}) {
  const email = String(body.email || '').trim();
  const phone = String(body.phone || '').replace(/[^\d]/g, '').trim();
  const nickname = String(body.nickname || '').trim();
  const location = String(body.location || '').trim();
  const bio = String(body.bio || '').trim();
  const password = String(body.password || '');
  const confirmPassword = String(body.confirmPassword || '');
  const securityQuestion = String(body.securityQuestion || '').trim();
  const securityAnswer = String(body.securityAnswer || '').trim();
  const inviteCode = String(body.inviteCode || '').trim();

  return {
    email,
    phone,
    nickname,
    location,
    bio,
    password,
    confirmPassword,
    securityQuestion,
    securityAnswer,
    inviteCode
  };
}

async function validateRegisterRequest(pool, request, settings = {}) {
  const registrationSettings = settings.registration || settings.site?.registration || {};
  const inviteRequired = Boolean(registrationSettings.inviteRequired);

  if (!request.email || !request.phone || !request.nickname || !request.password || !request.confirmPassword) {
    return { ok: false, message: '请填写完整的注册信息' };
  }

  if (!/^1[3-9]\d{9}$/.test(request.phone)) {
    return { ok: false, message: '请输入有效的手机号码' };
  }

  if (request.nickname.length < 2 || request.nickname.length > 20) {
    return { ok: false, message: '昵称长度必须在 2-20 个字符之间' };
  }

  if (inviteRequired && !request.inviteCode) {
    return { ok: false, message: '请输入邀请码' };
  }

  if (request.inviteCode) {
    const validation = await validateInviteCode(pool, request.inviteCode);
    if (!validation.ok) {
      return { ok: false, message: validation.message || '邀请码无效' };
    }
  }

  if (request.password !== request.confirmPassword) {
    return { ok: false, message: '两次输入的密码不一致' };
  }

  if (request.password.length < 6) {
    return { ok: false, message: '密码长度不能少于 6 位' };
  }

  if (!request.securityQuestion || !request.securityAnswer) {
    return { ok: false, message: '请填写密保问题和答案' };
  }

  return { ok: true };
}

module.exports = {
  normalizeRegisterRequest,
  validateRegisterRequest
};
