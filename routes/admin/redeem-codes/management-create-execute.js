async function executeRedeemCodeCreate(connection, {
  count,
  rewardType,
  rewardValue,
  maxUses,
  maxPerUser,
  userId,
  generateRedeemCode
}) {
  const codes = [];
  for (let i = 0; i < count; i += 1) {
    let code = '';
    let created = false;
    for (let attempt = 0; attempt < 10 && !created; attempt += 1) {
      code = generateRedeemCode(12);
      try {
        await connection.query(
          'INSERT INTO redemption_codes (code, exp_value, reward_type, reward_value, max_uses, max_per_user, used_count, is_active, created_by) VALUES (?, ?, ?, ?, ?, ?, 0, 1, ?)',
          [code, rewardValue, rewardType, rewardValue, maxUses, maxPerUser, userId]
        );
        created = true;
      } catch (err) {
        if (String(err.code || '') !== 'ER_DUP_ENTRY') {
          throw err;
        }
      }
    }

    if (!created) {
      throw new Error('生成兑换码失败');
    }

    codes.push(code);
  }

  return codes;
}

module.exports = {
  executeRedeemCodeCreate
};
