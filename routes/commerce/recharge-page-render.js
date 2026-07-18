const { loadWalletPageData } = require('./recharge-page-data');
const { buildWalletPageProps } = require('./recharge-page-props');

async function renderWalletPage({
  pool,
  req,
  res,
  loadSettings,
  isVipMembershipActive,
  getVipExpireDateValue,
  title,
  focusRecharge = false
}) {
  const data = await loadWalletPageData(pool, req, loadSettings);
  if (data.notFound) {
    return res.status(404).render('error', { message: 'Wallet user not found' });
  }

  const user = data.user;
  return res.render('wallet', buildWalletPageProps({
    title,
    user,
    commerce: data.commerce,
    vipActive: isVipMembershipActive(user),
    vipExpireAt: getVipExpireDateValue(user),
    pointsPerYuan: Math.max(1, Number(data.commerce.pointsPerYuan || 10)),
    rechargeMinAmountYuan: Math.max(1, Number(data.commerce.rechargeMinAmountYuan || 1)),
    focusRecharge
  }));
}

module.exports = {
  renderWalletPage
};
