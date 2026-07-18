
const crypto = require('crypto');

/**
 * 生成一个唯一的邀请码
 */
async function generateInviteCode(pool, inviterId, options = {}) {
  const maxUses = options.maxUses || 0;
  const rewardPoints = options.rewardPoints || 10;
  const inviterRewardPoints = options.inviterRewardPoints || 5;

  for (let i = 0; i < 10; i++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    try {
      await pool.query(
        'INSERT INTO invite_codes (code, inviter_id, max_uses, reward_points, inviter_reward_points) VALUES (?, ?, ?, ?, ?)',
        [code, inviterId, maxUses, rewardPoints, inviterRewardPoints]
      );
      return code;
    } catch (err) {
      if (err.code !== 'ER_DUP_ENTRY') throw err;
    }
  }
  throw new Error('无法生成唯一的邀请码');
}

/**
 * 校验邀请码并查找邀请人，返回 { ok, inviterId, rewardPoints, inviterRewardPoints }
 */
async function validateInviteCode(pool, code) {
  if (!code) return { ok: false };

  const [rows] = await pool.query(
    'SELECT inviter_id, used_count, max_uses, reward_points, inviter_reward_points FROM invite_codes WHERE code = ? AND is_active = 1',
    [code]
  );
  if (!rows || rows.length === 0) return { ok: false, message: '邀请码不存在或已停用' };

  const c = rows[0];
  if (c.max_uses > 0 && c.used_count >= c.max_uses) {
    return { ok: false, message: '邀请码已达使用上限' };
  }

  return {
    ok: true,
    inviterId: c.inviter_id,
    rewardPoints: c.reward_points,
    inviterRewardPoints: c.inviter_reward_points
  };
}

/**
 * 使用邀请码后增加计数
 */
async function consumeInviteCode(pool, code) {
  await pool.query('UPDATE invite_codes SET used_count = used_count + 1 WHERE code = ?', [code]);
}

/**
 * 给用户发放积分并记日志
 */
async function awardPoints(pool, userId, points, action, description) {
  if (points <= 0) return;
  await pool.query('UPDATE users SET balance_points = balance_points + ? WHERE id = ?', [points, userId]);
  await pool.query(
    'INSERT INTO balance_point_logs (user_id, action, point_change, description) VALUES (?, ?, ?, ?)',
    [userId, action, points, description]
  );
}

module.exports = {
  generateInviteCode,
  validateInviteCode,
  consumeInviteCode,
  awardPoints
};
