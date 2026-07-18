async function loadGiftDispatchContext(pool, codeId, normalizedUserIds) {
  const [codeRows] = await pool.query('SELECT * FROM redemption_codes WHERE id = ? LIMIT 1', [codeId]);
  if (!codeRows || codeRows.length === 0) {
    return { notFound: true };
  }

  const code = codeRows[0];
  const placeholders = normalizedUserIds.map(() => '?').join(',');
  const [userRows] = await pool.query(`SELECT id, username, nickname FROM users WHERE id IN (${placeholders})`, normalizedUserIds);
  const validUserIds = (userRows || []).map(user => Number(user.id)).filter(id => Number.isInteger(id) && id > 0);
  if (validUserIds.length === 0) {
    return { code, noValidUsers: true };
  }

  let canTrackGifts = false;
  try {
    const [giftColumns] = await pool.query(
      "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'redemption_gifts' AND COLUMN_NAME = 'user_id' LIMIT 1"
    );
    canTrackGifts = Array.isArray(giftColumns) && giftColumns.length > 0;
  } catch (_) {
    canTrackGifts = false;
  }

  let targetUserIds = validUserIds;
  if (canTrackGifts) {
    const [giftRows] = await pool.query(
      `SELECT user_id FROM redemption_gifts WHERE code_id = ? AND user_id IN (${placeholders})`,
      [codeId, ...validUserIds]
    );
    const existingGiftSet = new Set((giftRows || []).map(row => Number(row.user_id)));
    targetUserIds = validUserIds.filter(userId => !existingGiftSet.has(userId));
  }

  return {
    code,
    validUserIds,
    targetUserIds,
    canTrackGifts
  };
}

module.exports = {
  loadGiftDispatchContext
};
