const {
  calculateRedeemLevel,
} = require('./redeem-helpers');
const { validateRedeemCodeTransaction } = require('./redeem-transaction-validate');
const { applyRedeemCodeTransaction } = require('./redeem-transaction-apply');

async function runRedeemCodeTransaction(pool, helpers = {}, userId, codeValue) {
  const calculateLevel = calculateRedeemLevel(helpers);
  const extendVip = typeof helpers.extendUserVipMembership === 'function' ? helpers.extendUserVipMembership : null;
  const createRecharge = typeof helpers.createPointRecharge === 'function' ? helpers.createPointRecharge : null;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const validation = await validateRedeemCodeTransaction(connection, userId, codeValue);
    if (!validation.ok) {
      await connection.rollback();
      return validation;
    }

    const currentExp = Number(validation.user.exp || 0);
    const newExp = currentExp + Number(validation.code.exp_value || 0);
    const newLevel = calculateLevel(newExp);

    const result = await applyRedeemCodeTransaction(connection, {
      code: validation.code,
      userId,
      newExp,
      newLevel,
      extendVip,
      createRecharge,
      pool
    });

    if (!result.ok) {
      await connection.rollback();
      return result;
    }

    await connection.commit();
    return {
      ok: true,
      rewardType: validation.code.reward_type || 'exp',
      rewardValue: validation.code.reward_value || validation.code.exp_value || 0,
      message: result.message || '兑换成功'
    };
  } catch (err) {
    try {
      await connection.rollback();
    } catch (_) {}
    return { ok: false, message: err.message || '兑换失败' };
  } finally {
    connection.release();
  }
}

module.exports = {
  runRedeemCodeTransaction
};
