const { loadPostDetailComments } = require('./detail-queries-surroundings-comments');
const { loadPostDetailEngagementState } = require('./detail-queries-surroundings-engagement');
const { loadPostDetailRandomPosts } = require('./detail-queries-surroundings-random');
const { loadPostDetailRecommendedUsers } = require('./detail-queries-surroundings-users');

async function loadPostDetailSurroundings(pool, postId, viewerId) {
  const [comments, engagement, randomPosts, recommendedUsers] = await Promise.all([
    loadPostDetailComments(pool, postId),
    loadPostDetailEngagementState(pool, postId, viewerId),
    loadPostDetailRandomPosts(pool, postId),
    loadPostDetailRecommendedUsers(pool)
  ]);

  return {
    comments,
    isLiked: engagement.isLiked,
    isFavorited: engagement.isFavorited,
    randomPosts,
    recommendedUsers
  };
}

module.exports = {
  loadPostDetailSurroundings
};
