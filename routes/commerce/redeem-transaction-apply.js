async function applyRedeemCodeTransaction(connection, {
  code,
  userId,
  newExp,
  newLevel,
  extendVip,
  createRecharge,
  pool
}) {
  const rewardType = String(code.reward_type || code.reward_type || 'exp').toLowerCase();
  const rewardValue = Number(code.reward_value || code.exp_value || 0);
  const codeValue = String(code.code || '');

  // Apply reward based on type
  if (rewardType === 'exp') {
    await connection.query('UPDATE users SET exp = ?, level = ? WHERE id = ?', [newExp, newLevel, userId]);
  } else if (rewardType === 'points') {
    // Use createPointRecharge to add points and create order record
    if (typeof createRecharge === 'function') {
      await createRecharge(connection, {
        userId,
        amountYuan: 0,
        points: rewardValue,
        paymentMethod: 'redeem',
        note: '兑换码充值：' + codeValue,
        status: 'paid',
        orderNo: null,
        paidAt: new Date()
      });
    } else {
      // Fallback: direct update
      await connection.query(
        'UPDATE users SET balance_points = COALESCE(balance_points, 0) + ? WHERE id = ?',
        [rewardValue, userId]
      );
    }
  } else if (rewardType === 'vip') {
    // Use extendUserVipMembership to extend VIP and create order record
    if (typeof extendVip === 'function') {
      await extendVip(connection, {
        userId,
        months: rewardValue,
        amountPoints: 0,
        paymentMethod: 'redeem',
        source: 'purchase',
        note: '兑换码开通VIP：' + codeValue
      });
    } else {
      // Fallback: direct update
      const now = new Date();
      const expireAt = new Date(now);
      expireAt.setMonth(expireAt.getMonth() + rewardValue);
      await connection.query(
        'UPDATE users SET is_vip = 1, vip_expires_at = ? WHERE id = ?',
        [expireAt, userId]
      );
    }
  }

  // Update code usage count
  await connection.query('UPDATE redemption_codes SET used_count = used_count + 1 WHERE id = ?', [code.id]);

  // Record redemption log
  await connection.query(
    'INSERT INTO redemption_logs (code_id, user_id, exp_value, reward_type, reward_value) VALUES (?, ?, ?, ?, ?)',
    [code.id, userId, code.exp_value || 0, rewardType, rewardValue]
  );

  // Record exp log for exp type
  if (rewardType === 'exp') {
    await connection.query(
      'INSERT INTO exp_logs (user_id, action, exp_change, description) VALUES (?, ?, ?, ?)',
      [userId, 'redeem', code.exp_value || 0, '兑换码 ' + codeValue + ' 获得 ' + (code.exp_value || 0) + ' 经验值']
    );
  }

  return { ok: true, message: buildSuccessMessage(rewardType, rewardValue) };
}

function buildSuccessMessage(type, value) {
  if (type === 'points') return '兑换成功，获得 ' + value + ' 积分';
  if (type === 'vip') return '兑换成功，VIP 会员延长 ' + value + ' 个月';
  return '兑换成功，获得 ' + value + ' 经验值';
}

module.exports = {
  applyRedeemCodeTransaction
};
