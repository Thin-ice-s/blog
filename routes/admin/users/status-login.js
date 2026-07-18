function normalizeAdminUserDisableLoginReason(body = {}) {
  return String(body && body.reason || '').trim() || 'Login disabled by admin';
}

async function handleAdminUserDisableLogin(pool, req, reason) {
  await pool.query(
    `UPDATE users
     SET status = 'inactive',
         login_disabled_reason = ?,
         login_disabled_at = NOW(),
         login_disabled_by = ?
     WHERE id = ?`,
    [reason, req.session.user.id, req.params.id]
  );

  return {
    success: true,
    message: 'Login disabled'
  };
}

async function handleAdminUserEnableLogin(pool, req) {
  await pool.query(
    `UPDATE users
     SET status = 'active',
         login_disabled_reason = NULL,
         login_disabled_at = NULL,
         login_disabled_by = NULL
     WHERE id = ?`,
    [req.params.id]
  );

  return {
    success: true,
    message: 'Login enabled'
  };
}

module.exports = {
  normalizeAdminUserDisableLoginReason,
  handleAdminUserDisableLogin,
  handleAdminUserEnableLogin
};
