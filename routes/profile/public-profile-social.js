async function loadPublicProfileSocial(pool, targetId) {
  const [followerRows] = await pool.query(
    'SELECT COUNT(*) AS count FROM follows WHERE following_id = ?',
    [targetId]
  );
  const [followingRows] = await pool.query(
    'SELECT COUNT(*) AS count FROM follows WHERE follower_id = ?',
    [targetId]
  );
  const [recentFollowersRows] = await pool.query(
    `SELECT u.id, u.username, u.nickname, u.avatar, f.created_at
     FROM follows f
     JOIN users u ON u.id = f.follower_id
     WHERE f.following_id = ?
     ORDER BY f.created_at DESC
     LIMIT 6`,
    [targetId]
  );
  const [recentFollowingRows] = await pool.query(
    `SELECT u.id, u.username, u.nickname, u.avatar, f.created_at
     FROM follows f
     JOIN users u ON u.id = f.following_id
     WHERE f.follower_id = ?
     ORDER BY f.created_at DESC
     LIMIT 6`,
    [targetId]
  );

  return {
    followerCount: followerRows[0] ? Number(followerRows[0].count || 0) : 0,
    followingCount: followingRows[0] ? Number(followingRows[0].count || 0) : 0,
    recentFollowers: recentFollowersRows || [],
    recentFollowing: recentFollowingRows || []
  };
}

module.exports = {
  loadPublicProfileSocial
};
