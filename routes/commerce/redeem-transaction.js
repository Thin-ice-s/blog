const { runRedeemCodeTransaction } = require('./redeem-transaction-run');

async function redeemCode(pool, helpers = {}, userId, codeValue) {
  return runRedeemCodeTransaction(pool, helpers, userId, codeValue);
}

module.exports = {
  redeemCode
};
