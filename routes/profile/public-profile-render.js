const { loadPublicProfileData } = require('./public-profile-data');
const { normalizePublicProfileTargetId, buildPublicProfileNotFoundPayload } = require('./public-profile-target');
const { buildPublicProfileRenderProps } = require('./public-profile-view');

async function renderPublicProfilePage(pool, req, res, requestedId) {
  const viewer = req.session.user || null;
  const targetId = normalizePublicProfileTargetId(requestedId);

  if (!targetId) {
    return res.status(404).render('error', buildPublicProfileNotFoundPayload());
  }

  try {
    const profile = await loadPublicProfileData(pool, targetId, viewer);

    if (profile.notFound) {
      return res.status(404).render('error', buildPublicProfileNotFoundPayload());
    }

    return res.render('public-profile', buildPublicProfileRenderProps(profile, viewer));
  } catch (err) {
    console.error('获取公开主页失败:', err.message);
    return res.status(500).render('error', { message: '获取公开主页失败' });
  }
}

module.exports = {
  renderPublicProfilePage
};
