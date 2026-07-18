function normalizeProfileUpdateRequest(body = {}, helpers = {}) {
  const nickname = String(body.nickname || '').trim();
  const email = String(body.email || '').trim();
  const rawPhone = body.phone;
  const bio = String(body.bio || '').trim();
  const location = String(body.location || '').trim();
  const securityAnswer = String(body.securityAnswer || '').trim();
  const privacySettings = body.privacySettings;
  const normalizePhoneNumber = typeof helpers.normalizePhoneNumber === 'function'
    ? helpers.normalizePhoneNumber
    : (value) => String(value || '').replace(/[^\d+]/g, '').trim();
  const isValidPhoneNumber = typeof helpers.isValidPhoneNumber === 'function'
    ? helpers.isValidPhoneNumber
    : (value) => /^1[3-9]\d{9}$/.test(normalizePhoneNumber(value));
  const phone = normalizePhoneNumber(rawPhone);

  if (!nickname || !email || !isValidPhoneNumber(phone)) {
    return { ok: false, status: 400, message: 'Please provide a valid nickname, email, and phone number' };
  }

  return {
    ok: true,
    nickname,
    email,
    phone,
    bio,
    location,
    securityAnswer: securityAnswer || null,
    privacySettings: privacySettings || null
  };
}

module.exports = {
  normalizeProfileUpdateRequest
};
