async function loadPublicProfileRelations(pool, viewer, targetId, profileUserId) {
  let isFollowing = false;
  let isFriend = false;

  if (viewer && Number(viewer.id) !== Number(profileUserId)) {
    const [followRows] = await pool.query(
      'SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ? LIMIT 1',
      [viewer.id, targetId]
    );
    const [friendRows] = await pool.query(
      `SELECT COUNT(*) AS cnt
       FROM follows f1
       JOIN follows f2
         ON f1.follower_id = ? AND f1.following_id = ?
        AND f2.follower_id = ? AND f2.following_id = ?`,
      [viewer.id, targetId, targetId, viewer.id]
    );
    isFollowing = followRows.length > 0;
    isFriend = friendRows[0] && friendRows[0].cnt > 0;
  }

  return { isFollowing, isFriend };
}

module.exports = {
  loadPublicProfileRelations
};
