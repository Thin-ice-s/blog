// 兑换码发放通知：把礼包到账提示发给领取兑换码的用户。
async function notifyGiftDispatch(notifyUsersById, pool, targetUserIds, code) {
  await notifyUsersById(
    pool,
    targetUserIds,
    'redeem_gift',
    `管理员向你发放了兑换码 ${code.code}，可获得 ${code.exp_value} 积分。`,
    code.id
  );
}

module.exports = {
  notifyGiftDispatch
};
