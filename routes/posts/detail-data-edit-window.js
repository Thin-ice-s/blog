function canEditPostDetail(accessState, settings) {
  if (!accessState.viewer) {
    return false;
  }

  if (accessState.isAdminUser) {
    return true;
  }

  if (!accessState.isOwner) {
    return false;
  }

  const editWindowMins = settings.site && Number.isFinite(Number(settings.site.editWindowMins))
    ? Number(settings.site.editWindowMins)
    : 30;
  if (editWindowMins === 0) {
    return true;
  }

  const postTime = new Date(accessState.postRecord.created_at).getTime();
  return (Date.now() - postTime) < editWindowMins * 60 * 1000;
}

module.exports = {
  canEditPostDetail
};
