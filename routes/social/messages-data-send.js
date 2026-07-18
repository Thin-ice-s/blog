async function sendPrivateMessage(pool, currentUser, toUserId, content) {
  if (!Number.isInteger(toUserId) || toUserId <= 0) {
    return { invalid: true, message: '接收用户无效' };
  }

  if (!content) {
    return { invalid: true, message: '消息内容不能为空' };
  }

  if (toUserId === currentUser.id) {
    return { invalid: true, message: '不能给自己发送私信' };
  }

  const [users] = await pool.query(
    'SELECT id, username, nickname FROM users WHERE id = ?',
    [toUserId]
  );
  if (users.length === 0) {
    return { notFound: true };
  }

  const [friends] = await pool.query(
    `SELECT COUNT(*) AS cnt
     FROM follows f1
     JOIN follows f2
       ON f1.follower_id = ? AND f1.following_id = ?
      AND f2.follower_id = ? AND f2.following_id = ?`,
    [currentUser.id, toUserId, toUserId, currentUser.id]
  );
  if (!friends[0] || friends[0].cnt === 0) {
    return { forbidden: true };
  }

  const [result] = await pool.query(
    'INSERT INTO messages (from_user_id, to_user_id, content) VALUES (?, ?, ?)',
    [currentUser.id, toUserId, content]
  );

  await pool.query(
    'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
    [
      toUserId,
      'message',
      `${currentUser.nickname || currentUser.username} 给你发来了一条私信`,
      currentUser.id
    ]
  );

  return {
    messageId: result.insertId
  };
}

module.exports = {
  sendPrivateMessage
};
