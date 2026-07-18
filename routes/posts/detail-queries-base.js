function parsePostBlocks(blocksValue) {
  try {
    return blocksValue ? JSON.parse(blocksValue) : [];
  } catch (_) {
    return [];
  }
}

function buildModerationBanner(post) {
  if (post.review_status === 'pending') {
    return {
      type: 'pending',
      title: 'Post pending review',
      content: 'The post will appear publicly after approval.'
    };
  }

  if (post.review_status === 'rejected') {
    return {
      type: 'rejected',
      title: 'Post rejected',
      content: post.review_reason || 'The content did not pass review.'
    };
  }

  return null;
}

async function loadPostRecord(pool, postId) {
  const [posts] = await pool.query(
    'SELECT p.*, u.username, u.nickname, u.avatar, c.name AS category_name, c.color AS category_color FROM posts p LEFT JOIN users u ON p.user_id = u.id LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
    [postId]
  );
  return posts && posts[0] ? posts[0] : null;
}

module.exports = {
  parsePostBlocks,
  buildModerationBanner,
  loadPostRecord
};
