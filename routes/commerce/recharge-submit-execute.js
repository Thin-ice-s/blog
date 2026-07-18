async function executeRechargeSubmit(pool, {
  userId,
  amountYuan,
  note,
  paymentMethod,
  pointsPerYuan,
  createPointRecharge,
  calculatePointAmount
}) {
  const points = calculatePointAmount(amountYuan, pointsPerYuan);
  const order = createPointRecharge
    ? await createPointRecharge(pool, {
      userId,
      amountYuan,
      points,
      paymentMethod,
      note,
      status: 'paid'
    })
    : { orderNo: null };

  const response = {
    success: true,
    message: `Recharge successful, credited ${points} points`,
    orderNo: order.orderNo,
    amountYuan,
    points
  };

  if (paymentMethod === 'alipay' && order.orderNo) {
    response.payUrl = `/recharge/result?orderNo=${encodeURIComponent(order.orderNo)}`;
  }

  return {
    ok: true,
    response
  };
}

module.exports = {
  executeRechargeSubmit
};
