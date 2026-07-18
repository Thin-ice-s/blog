function createCommerceContextPayments(helpers = {}) {
  return {
    calculatePointAmount: typeof helpers.calculatePointAmount === 'function'
      ? helpers.calculatePointAmount
      : (amountYuan, pointsPerYuan) => Math.max(0, Math.round(Math.max(0, Number(amountYuan) || 0) * Math.max(1, Number(pointsPerYuan) || 1))),
    getRechargeMinAmountYuan: typeof helpers.getRechargeMinAmountYuan === 'function'
      ? helpers.getRechargeMinAmountYuan
      : (settings = {}) => Math.max(1, Number(settings?.commerce?.rechargeMinAmountYuan || 1)),
    normalizePaymentMethod: typeof helpers.normalizePaymentMethod === 'function'
      ? helpers.normalizePaymentMethod
      : (value) => {
        const raw = String(value || 'manual').toLowerCase().trim();
        return ['redeem', 'manual', 'points'].includes(raw) ? raw : 'manual';
      },
    formatRechargeOrderRow: typeof helpers.formatRechargeOrderRow === 'function'
      ? helpers.formatRechargeOrderRow
      : (row = {}) => ({
        orderNo: String(row.order_no || row.orderNo || '').trim(),
        userId: Number(row.user_id || row.userId || 0),
        amountYuan: Number(row.amount_yuan || row.amountYuan || 0),
        points: Number(row.points || 0),
        paymentMethod: String(row.payment_method || row.paymentMethod || 'manual'),
        status: String(row.status || 'pending').toLowerCase(),
        paidAt: row.paid_at || row.paidAt || null,
        tradeNo: row.trade_no || row.tradeNo || null,
        note: String(row.note || '').trim(),
        createdAt: row.created_at || row.createdAt || null
      })
  };
}

module.exports = {
  createCommerceContextPayments
};
