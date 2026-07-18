async function handleAdminUserExpUpdate(pool, req, exp, calculateLevel, reason) {
  await pool.query(
    'UPDATE users SET exp = ?, level = ? WHERE id = ?',
    [exp, calculateLevel(exp), req.params.id]
  );
  await pool.query(
    'INSERT INTO exp_logs (user_id, action, exp_change, description) VALUES (?, ?, ?, ?)',
    [req.params.id, 'admin_set_exp', 0, reason]
  );

  return {
    success: true,
    message: '经验值已更新'
  };
}

async function handleAdminUserBalancePointsUpdate(pool, req, balancePoints, reason) {
  await pool.query(
    'UPDATE users SET balance_points = ? WHERE id = ?',
    [balancePoints, req.params.id]
  );
  await pool.query(
    'INSERT INTO balance_point_logs (user_id, action, point_change, description) VALUES (?, ?, ?, ?)',
    [req.params.id, 'admin_set_balance_points', 0, reason]
  );

  return {
    success: true,
    message: '充值积分已更新'
  };
}

module.exports = {
  handleAdminUserExpUpdate,
  handleAdminUserBalancePointsUpdate
};
