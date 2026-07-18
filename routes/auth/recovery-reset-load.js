async function loadRecoveryResetUser(pool, userId) {
  const [users] = await pool.query(
    'SELECT id, security_answer, role FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  if (!users || users.length === 0) {
    return { ok: false, message: '账号不存在' };
  }

  const user = users[0];
  if (user.role === 'admin') {
    return {
      ok: false,
      code: 'ADMIN_LOCKED',
      message: '管理员账号请联系站长处理'
    };
  }

  return {
    ok: true,
    user
  };
}

module.exports = {
  loadRecoveryResetUser
};
