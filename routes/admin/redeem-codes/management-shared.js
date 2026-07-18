function createRedeemCodeGenerator(helpers = {}) {
  if (typeof helpers.generateRedeemCode === 'function') {
    return helpers.generateRedeemCode;
  }

  return (length = 12) => Array.from(
    { length: Math.max(6, Math.min(24, Number(length) || 12)) },
    () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]
  ).join('');
}

module.exports = {
  createRedeemCodeGenerator
};
