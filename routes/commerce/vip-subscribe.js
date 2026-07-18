const { buildVipSubscriptionPlan } = require('./vip-plan');

async function submitVipSubscription({
  pool,
  userId,
  months,
  paymentMethod,
  settings,
  calculatePointAmount,
  normalizePaymentMethod,
  extendUserVipMembership
}) {
  const plan = buildVipSubscriptionPlan(settings);
  const normalizedMonths = Math.max(1, parseInt(months, 10) || 1);
  const normalizedPaymentMethod = normalizePaymentMethod(paymentMethod);

  if (!plan.vipMonths.includes(normalizedMonths)) {
    return {
      ok: false,
      status: 400,
      message: 'Please select a valid VIP duration'
    };
  }

  const amountYuan = Number((normalizedMonths * plan.vipMonthlyPriceYuan).toFixed(2));
  const amountPoints = calculatePointAmount(amountYuan, plan.pointsPerYuan);
  const result = extendUserVipMembership
    ? await extendUserVipMembership(pool, {
      userId,
      months: normalizedMonths,
      amountPoints,
      paymentMethod: normalizedPaymentMethod,
      source: 'purchase',
      note: `Web VIP subscription ${normalizedMonths} months`
    })
    : { orderNo: null };

  return {
    ok: true,
    status: 200,
    message: amountPoints > 0 ? `VIP activated, deducted ${amountPoints} points` : 'VIP activated',
    orderNo: result.orderNo,
    months: normalizedMonths,
    amountYuan,
    points: amountPoints,
    expireAt: result.expireAt || null
  };
}

module.exports = {
  submitVipSubscription
};
