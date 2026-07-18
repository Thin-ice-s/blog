function buildWalletPageProps({
  title,
  user,
  commerce,
  vipActive,
  vipExpireAt,
  pointsPerYuan,
  rechargeMinAmountYuan,
  focusRecharge
}) {
  return {
    title,
    user,
    commerce,
    vipActive,
    vipExpireAt,
    pointsPerYuan,
    rechargeMinAmountYuan,
    focusRecharge
  };
}

module.exports = {
  buildWalletPageProps
};
