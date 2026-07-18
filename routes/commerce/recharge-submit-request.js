function normalizeRechargeSubmitRequest(body = {}, helpers = {}) {
  const loadSettings = typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({});
  const getRechargeMinAmountYuan = typeof helpers.getRechargeMinAmountYuan === 'function'
    ? helpers.getRechargeMinAmountYuan
    : () => 0;
  const normalizePaymentMethod = typeof helpers.normalizePaymentMethod === 'function'
    ? helpers.normalizePaymentMethod
    : (value) => String(value || '').trim().toLowerCase();

  const settings = loadSettings();
  const commerce = settings.commerce || {};
  const minAmountYuan = getRechargeMinAmountYuan(settings);
  const pointsPerYuan = Math.max(1, Number(commerce.pointsPerYuan || 10));
  const amountYuan = Math.max(0, Math.round(Number(body.amountYuan) * 100) / 100);
  const paymentMethod = normalizePaymentMethod(body.paymentMethod);
  const note = String(body.note || '').trim();

  if (!Number.isFinite(amountYuan) || amountYuan < minAmountYuan) {
    return {
      ok: false,
      status: 400,
      message: `Recharge amount must be at least ${minAmountYuan.toFixed(2)}`
    };
  }

  return {
    ok: true,
    amountYuan,
    paymentMethod,
    note,
    pointsPerYuan
  };
}

module.exports = {
  normalizeRechargeSubmitRequest
};
