// 投票系统模块

function safeParseBlocks(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function toInt(value) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

function getVoteBlockKey(postId, block, index) {
  if (block && block.id !== undefined && block.id !== null && block.id !== '') {
    return String(block.id);
  }
  return `vote-${postId}-${index}`;
}

function normalizeOptions(options, fallbackCount) {
  const list = Array.isArray(options) ? options : [];
  const count = Math.max(list.length, fallbackCount || 0);
  return Array.from({ length: count }, (_, idx) => {
    const text = String(list[idx] || '').trim();
    return text || `选项 ${idx + 1}`;
  });
}

function buildVoteDescriptors(postId, blocks) {
  const list = Array.isArray(blocks) ? blocks : [];
  return list
    .map((block, index) => {
      if (!block || block.type !== 'vote') return null;
      const options = normalizeOptions(block.options, 2);
      return {
        index,
        key: getVoteBlockKey(postId, block, index),
        question: String(block.question || '').trim(),
        options,
        rawBlock: block,
      };
    })
    .filter(Boolean);
}

function resolveVoteTarget(postId, blocks, blockKey, blockIndex) {
  const descriptors = buildVoteDescriptors(postId, blocks);
  const key = blockKey != null && String(blockKey).trim() ? String(blockKey).trim() : '';
  const index = toInt(blockIndex);

  if (key) {
    const byKey = descriptors.find(d => d.key === key);
    if (byKey) return byKey;
  }

  if (index !== null) {
    const byIndex = descriptors.find(d => d.index === index);
    if (byIndex) return byIndex;
  }

  return null;
}

async function hasExistingVote(pool, postId, blockKey, userId) {
  const [rows] = await pool.query(
    'SELECT id FROM post_votes WHERE post_id = ? AND block_key = ? AND user_id = ? LIMIT 1',
    [postId, blockKey, userId]
  );
  return rows.length > 0;
}

async function removeVotesForMissingBlocks(pool, postId, keptKeys = []) {
  const normalizedKeys = Array.isArray(keptKeys) ? keptKeys.map(key => String(key)) : [];
  if (normalizedKeys.length === 0) {
    await pool.query('DELETE FROM post_votes WHERE post_id = ?', [postId]);
    return;
  }

  const placeholders = normalizedKeys.map(() => '?').join(',');
  await pool.query(
    `DELETE FROM post_votes WHERE post_id = ? AND block_key NOT IN (${placeholders})`,
    [postId, ...normalizedKeys]
  );
}

async function getPostVoteState(pool, postId, blocks, userId = null) {
  const descriptors = buildVoteDescriptors(postId, blocks);
  if (descriptors.length === 0) {
    return { byKey: {}, byIndex: [], voteBlocks: [] };
  }

  const [rows] = await pool.query(
    'SELECT block_key, option_index, user_id FROM post_votes WHERE post_id = ? ORDER BY created_at ASC',
    [postId]
  );

  const countsByKey = new Map();
  const userSelectionByKey = new Map();
  const normalizedUserId = toInt(userId);

  rows.forEach(row => {
    const key = String(row.block_key || '');
    if (!key) return;

    if (!countsByKey.has(key)) countsByKey.set(key, []);
    const optionIndex = toInt(row.option_index);
    if (optionIndex !== null) {
      countsByKey.get(key).push(optionIndex);
    }

    if (normalizedUserId !== null && toInt(row.user_id) === normalizedUserId) {
      userSelectionByKey.set(key, optionIndex);
    }
  });

  const byKey = {};
  const byIndex = new Array(Array.isArray(blocks) ? blocks.length : 0).fill(null);

  descriptors.forEach(desc => {
    const votes = countsByKey.get(desc.key) || [];
    const counts = new Array(desc.options.length).fill(0);

    votes.forEach(optionIndex => {
      if (optionIndex !== null && optionIndex >= 0 && optionIndex < counts.length) {
        counts[optionIndex] += 1;
      }
    });

    const totalVotes = counts.reduce((sum, count) => sum + count, 0);
    const userOptionIndex = userSelectionByKey.has(desc.key) ? userSelectionByKey.get(desc.key) : null;
    const options = desc.options.map((text, optionIndex) => {
      const count = counts[optionIndex] || 0;
      const percent = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
      return {
        text,
        count,
        percent,
      };
    });

    const state = {
      key: desc.key,
      index: desc.index,
      question: desc.question,
      options,
      totalVotes,
      userOptionIndex,
      hasVoted: userOptionIndex !== null && userOptionIndex !== undefined,
      isLocked: totalVotes > 0,
    };

    byKey[desc.key] = state;
    byIndex[desc.index] = state;
  });

  return {
    byKey,
    byIndex,
    voteBlocks: descriptors.map(desc => byKey[desc.key]).filter(Boolean),
  };
}

module.exports.init = function initPollModule(app, pool, helpers) {
  const { isLogin } = helpers;

  const pollService = {
    getPostVoteState: (postId, blocks, userId) => getPostVoteState(pool, postId, blocks, userId),
  };

  helpers.pollService = pollService;
  app.pollService = pollService;

  app.get('/api/posts/:id/vote-state', async (req, res) => {
    try {
      const postId = toInt(req.params.id);
      if (!postId) {
        return res.status(400).json({ success: false, message: '帖子 ID 无效' });
      }

      const [posts] = await pool.query('SELECT blocks FROM posts WHERE id = ?', [postId]);
      if (posts.length === 0) {
        return res.status(404).json({ success: false, message: '帖子不存在' });
      }

      const blocks = safeParseBlocks(posts[0].blocks);
      const voteState = await getPostVoteState(pool, postId, blocks, req.session.user ? req.session.user.id : null);
      res.json({ success: true, voteState });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.post('/api/posts/:id/vote', isLogin, async (req, res) => {
    try {
      const postId = toInt(req.params.id);
      const optionIndex = toInt(req.body.optionIndex);
      const blockKey = req.body.blockKey;
      const blockIndex = req.body.blockIndex;
      const userId = req.session.user.id;

      if (!postId) {
        return res.status(400).json({ success: false, message: '帖子 ID 无效' });
      }

      if (optionIndex === null || optionIndex < 0) {
        return res.status(400).json({ success: false, message: '选项无效' });
      }

      const [posts] = await pool.query('SELECT blocks FROM posts WHERE id = ?', [postId]);
      if (posts.length === 0) {
        return res.status(404).json({ success: false, message: '帖子不存在' });
      }

      const blocks = safeParseBlocks(posts[0].blocks);
      const target = resolveVoteTarget(postId, blocks, blockKey, blockIndex);
      if (!target) {
        return res.status(400).json({ success: false, message: '投票模块未找到或已失效' });
      }

      if (optionIndex >= target.options.length) {
        return res.status(400).json({ success: false, message: '选项无效' });
      }

      const existingVote = await hasExistingVote(pool, postId, target.key, userId);
      if (existingVote) {
        return res.status(409).json({ success: false, message: '你已经投过票，不能重复投票' });
      }

      await pool.query(
        'INSERT INTO post_votes (post_id, block_key, user_id, option_index) VALUES (?, ?, ?, ?)',
        [postId, target.key, userId, optionIndex]
      );

      const voteState = await getPostVoteState(pool, postId, blocks, userId);
      res.json({
        success: true,
        message: '投票成功',
        vote: voteState.byKey[target.key] || null,
        voteState,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  console.log('🗳️ 投票模块已加载');
};

module.exports._internal = {
  safeParseBlocks,
  getVoteBlockKey,
  buildVoteDescriptors,
  resolveVoteTarget,
  getPostVoteState,
  hasExistingVote,
  removeVotesForMissingBlocks,
};
