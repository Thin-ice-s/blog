async function runGiftDispatch({
  pool,
  codeId,
  normalizedUserIds,
  loadGiftDispatchContext,
  recordGiftDispatch,
  notifyGiftDispatch,
  notifyUsersById
}) {
  const dispatch = await loadGiftDispatchContext(pool, codeId, normalizedUserIds);
  if (dispatch.notFound) {
    return { ok: false, message: 'Redemption code not found' };
  }
  if (dispatch.noValidUsers) {
    return { ok: false, message: 'No valid users to receive the gift' };
  }
  if (dispatch.targetUserIds.length === 0) {
    return { ok: false, message: 'All target users have already received it' };
  }

  await recordGiftDispatch(pool, dispatch.code.id, dispatch.targetUserIds, dispatch.canTrackGifts);
  await notifyGiftDispatch(notifyUsersById, pool, dispatch.targetUserIds, dispatch.code);

  const skippedCount = normalizedUserIds.length - dispatch.targetUserIds.length;
  const skippedSuffix = skippedCount > 0 ? `, skipped ${skippedCount} already-dispatched users` : '';

  return {
    ok: true,
    message: `Gift sent to ${dispatch.targetUserIds.length} users${skippedSuffix}`
  };
}

module.exports = {
  runGiftDispatch
};
