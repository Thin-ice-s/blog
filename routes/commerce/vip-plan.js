function buildVipSubscriptionPlan(settings) {
  const commerce = settings.commerce || {};
  const pointsPerYuan = Math.max(1, Number(commerce.pointsPerYuan || 10));
  const vipMonthlyPriceYuan = Number(commerce.vipMonthlyPriceYuan != null ? commerce.vipMonthlyPriceYuan : 5) || 0;
  const vipMonths = Array.isArray(commerce.vipPackageMonths) && commerce.vipPackageMonths.length > 0
    ? Array.from(new Set(commerce.vipPackageMonths.map((months) => Math.max(1, parseInt(months, 10) || 1))))
    : [1, 3, 6, 12];

  return {
    pointsPerYuan,
    vipMonthlyPriceYuan,
    vipMonths
  };
}

module.exports = {
  buildVipSubscriptionPlan
};
