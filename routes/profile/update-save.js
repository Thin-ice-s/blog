async function saveProfileUpdate(pool, userId, request) {
  const [phoneRows] = await pool.query(
    'SELECT id FROM users WHERE phone = ? AND id <> ? LIMIT 1',
    [request.phone, userId]
  );
  if (phoneRows.length > 0) {
    return { ok: false, status: 400, message: 'This phone number is already in use' };
  }

  const updates = [
    'nickname = ?',
    'email = ?',
    'phone = ?',
    'bio = ?',
    'location = ?'
  ];
  const params = [
    request.nickname,
    request.email,
    request.phone,
    request.bio,
    request.location
  ];

  if (request.securityAnswer) {
    updates.push('security_answer = ?');
    params.push(request.securityAnswer);
  }

  if (request.privacySettings) {
    updates.push('privacy_settings = ?');
    params.push(request.privacySettings);
  }

  params.push(userId);

  await pool.query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
    params
  );

  return { ok: true };
}

module.exports = {
  saveProfileUpdate
};
