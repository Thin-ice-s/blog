async function checkRegisterAccountAvailability(pool, email, phone) {
  const [emailRows] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  const [phoneRows] = await pool.query('SELECT id FROM users WHERE phone = ? LIMIT 1', [phone]);

  if ((emailRows || []).length > 0) {
    return { ok: false, message: '邮箱已存在', code: 'EMAIL_TAKEN' };
  }

  if ((phoneRows || []).length > 0) {
    return { ok: false, message: '手机号已存在', code: 'PHONE_TAKEN' };
  }

  return { ok: true };
}

module.exports = {
  checkRegisterAccountAvailability
};
