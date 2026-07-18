function buildPublicProfileRenderProps(profile, viewer) {
  return {
    title: `${profile.profileUser.nickname || profile.profileUser.username} 的主页`,
    profileUser: profile.profileUser,
    viewer,
    isOwnProfile: viewer && Number(viewer.id) === Number(profile.profileUser.id),
    isFollowing: profile.isFollowing,
    isFriend: profile.isFriend,
    publicPosts: profile.publicPosts,
    recentFollowers: profile.recentFollowers,
    recentFollowing: profile.recentFollowing,
    postCount: profile.postCount,
    followerCount: profile.followerCount,
    followingCount: profile.followingCount
  };
}

module.exports = {
  buildPublicProfileRenderProps
};
