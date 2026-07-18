async function loadMutualFriends(pool, userId) {
  const [friends] = await pool.query(
    `SELECT u.id, u.username, u.nickname, u.avatar, u.level, u.bio
     FROM users u
     WHERE EXISTS (SELECT 1 FROM follows WHERE follower_id = ? AND following_id = u.id)
       AND EXISTS (SELECT 1 FROM follows WHERE follower_id = u.id AND following_id = ?)
     ORDER BY u.nickname, u.username`,
    [userId, userId]
  );
  return friends || [];
}

module.exports = {
  loadMutualFriends
};
