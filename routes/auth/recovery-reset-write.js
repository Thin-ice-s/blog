async function updateRecoveryResetPassword(pool, hashSecretValue, userId, newPassword) {
  await pool.query('UPDATE users SET password = ? WHERE id = ?', [await hashSecretValue(newPassword), userId]);
}

module.exports = {
  updateRecoveryResetPassword
};
