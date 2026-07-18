function buildProfilePhoneHelpers(helpers = {}) {
  const normalizePhoneNumber = typeof helpers.normalizePhoneNumber === 'function'
    ? helpers.normalizePhoneNumber
    : (value) => String(value || '').replace(/[^\d+]/g, '').trim();
  const isValidPhoneNumber = typeof helpers.isValidPhoneNumber === 'function'
    ? helpers.isValidPhoneNumber
    : (value) => /^1[3-9]\d{9}$/.test(normalizePhoneNumber(value));

  return {
    normalizePhoneNumber,
    isValidPhoneNumber
  };
}

module.exports = {
  buildProfilePhoneHelpers
};
