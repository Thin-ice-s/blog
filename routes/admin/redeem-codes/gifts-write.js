async function recordGiftDispatch(pool, codeId, targetUserIds, canTrackGifts) {
  if (!canTrackGifts || targetUserIds.length === 0) {
    return;
  }

  for (const userId of targetUserIds) {
    await pool.query('INSERT INTO redemption_gifts (code_id, user_id) VALUES (?, ?)', [codeId, userId]);
  }
}

module.exports = {
  recordGiftDispatch
};
