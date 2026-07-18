async function loadRedeemLogs(pool, userId, limit = 50) {
  const [rows] = await pool.query(
    `SELECT rl.*, rc.code
     FROM redemption_logs rl
     LEFT JOIN redemption_codes rc ON rl.code_id = rc.id
     WHERE rl.user_id = ?
     ORDER BY rl.created_at DESC
     LIMIT ?`,
    [userId, limit]
  );
  return (rows || []).map(row => ({
    ...row,
    reward_type: row.reward_type || 'exp',
    reward_value: Number(row.reward_value || row.exp_value || 0)
  }));
}

async function loadRedeemCodeForUpdate(connection, codeValue) {
  const [rows] = await connection.query(
    `SELECT * FROM redemption_codes WHERE code = ? AND is_active = 1 LIMIT 1 FOR UPDATE`,
    [codeValue]
  );
  if (!rows || rows.length === 0) return null;
  const row = rows[0];
  return {
    ...row,
    reward_type: String(row.reward_type || 'exp'),
    reward_value: Number(row.reward_value || row.exp_value || 0)
  };
}

async function loadRedeemUsageCount(connection, codeId, userId) {
  const [rows] = await connection.query(
    'SELECT COUNT(*) AS cnt FROM redemption_logs WHERE code_id = ? AND user_id = ?',
    [codeId, userId]
  );
  return rows && rows[0] ? Number(rows[0].cnt) : 0;
}

async function loadRedeemUserForUpdate(connection, userId) {
  const [rows] = await connection.query(
    'SELECT id, exp, level, is_vip, vip_expires_at, balance_points FROM users WHERE id = ? LIMIT 1 FOR UPDATE',
    [userId]
  );
  return rows && rows[0] ? rows[0] : null;
}

module.exports = {
  loadRedeemLogs,
  loadRedeemCodeForUpdate,
  loadRedeemUsageCount,
  loadRedeemUserForUpdate
};
