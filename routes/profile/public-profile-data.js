const { loadPublicProfileBase } = require('./public-profile-base');
const { loadPublicProfilePosts } = require('./public-profile-posts');
const { loadPublicProfileSocial } = require('./public-profile-social');
const { loadPublicProfileRelations } = require('./public-profile-relations');

async function loadPublicProfileData(pool, targetId, viewer) {
  const base = await loadPublicProfileBase(pool, targetId, viewer);
  if (base.notFound) {
    return { notFound: true };
  }

  const [posts, social, relations] = await Promise.all([
    loadPublicProfilePosts(pool, targetId),
    loadPublicProfileSocial(pool, targetId),
    loadPublicProfileRelations(pool, viewer, targetId, base.profileUser.id)
  ]);

  return {
    profileUser: base.profileUser,
    publicPosts: posts.publicPosts,
    recentFollowers: social.recentFollowers,
    recentFollowing: social.recentFollowing,
    postCount: posts.postCount,
    followerCount: social.followerCount,
    followingCount: social.followingCount,
    isFollowing: relations.isFollowing,
    isFriend: relations.isFriend
  };
}

module.exports = {
  loadPublicProfileData
};
