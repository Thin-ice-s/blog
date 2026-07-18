async function loadPostDetailEngagementState(pool, postId, viewerId) {
  const likeQuery = 'SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ? LIMIT 1';
  const favoriteQuery = 'SELECT 1 FROM favorites WHERE post_id = ? AND user_id = ? LIMIT 1';

  const [likeResult, favoriteResult] = await Promise.all([
    viewerId ? pool.query(likeQuery, [postId, viewerId]) : Promise.resolve([[]]),
    viewerId ? pool.query(favoriteQuery, [postId, viewerId]) : Promise.resolve([[]])
  ]);

  return {
    isLiked: likeResult && likeResult[0] ? likeResult[0].length > 0 : false,
    isFavorited: favoriteResult && favoriteResult[0] ? favoriteResult[0].length > 0 : false
  };
}

module.exports = {
  loadPostDetailEngagementState
};
