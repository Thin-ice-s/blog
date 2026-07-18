const { isVipMembershipActive } = require('./commerce-core');

function shuffleArray(items = []) {
  if (!Array.isArray(items) || items.length <= 1) {
    return Array.isArray(items) ? items.slice() : [];
  }

  const shuffled = items.slice();
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function buildPostCardSelect({
  includeCategory = true,
  includeCommentCount = true
} = {}) {
  const fields = [
    'p.id',
    'p.user_id',
    'p.category_id',
    'p.title',
    'p.content AS summary',
    'p.cover_image',
    'p.views',
    'p.likes',
    'p.is_sticky',
    'p.is_featured',
    'p.status',
    'p.review_status',
    'p.created_at',
    'u.username',
    'u.nickname',
    'u.avatar'
  ];

  if (includeCategory) {
    fields.push('c.name AS category_name', 'c.color AS category_color');
  }
  if (includeCommentCount) {
    fields.push('COALESCE(cc.comment_count, 0) AS comment_count');
  }

  return fields.join(', ');
}

function buildCommentCountJoin(alias = 'cc') {
  return ` LEFT JOIN (SELECT post_id, COUNT(*) AS comment_count FROM comments GROUP BY post_id) ${alias} ON ${alias}.post_id = p.id`;
}

function buildCacheKey(parts = []) {
  if (!Array.isArray(parts)) {
    return String(parts || '');
  }
  return parts
    .map(part => {
      if (part === null || part === undefined) return '';
      if (typeof part === 'object') return JSON.stringify(part);
      return String(part);
    })
    .join('::');
}

function inlineNumericSql(sql, params = []) {
  const values = Array.isArray(params) ? params : [];
  let index = 0;
  return String(sql || '').replace(/\?/g, () => {
    const value = values[index++];
    const numeric = Number(value);
    return Number.isFinite(numeric) ? String(numeric) : '0';
  });
}

function buildAccessScopeKey(currentUser = null) {
  if (!currentUser || !currentUser.id) {
    return 'anon';
  }
  const role = String(currentUser.role || 'user');
  const level = Math.max(0, Number(currentUser.level) || 0);
  const vipFlag = isVipMembershipActive(currentUser) ? 1 : 0;
  return [
    role === 'admin' ? 'admin' : 'user',
    `u${Number(currentUser.id) || 0}`,
    `l${level}`,
    `v${vipFlag}`
  ].join(':');
}

const fragmentCacheStore = new Map();

async function getCachedFragment(cacheKey, ttlMs, loader) {
  const key = String(cacheKey || '');
  const now = Date.now();
  const entry = fragmentCacheStore.get(key);
  if (entry && entry.expiresAt > now) {
    return entry.promise;
  }

  const pending = Promise.resolve()
    .then(() => loader())
    .catch(err => {
      fragmentCacheStore.delete(key);
      throw err;
    });

  fragmentCacheStore.set(key, {
    promise: pending,
    expiresAt: ttlMs > 0 ? now + ttlMs : 0
  });

  return pending;
}

function clearCachedFragments() {
  fragmentCacheStore.clear();
}

function normalizePostSort(sort, fallback = 'latest') {
  const value = String(sort || '').toLowerCase();
  const allowed = new Set(['all', 'latest', 'hot', 'featured']);
  return allowed.has(value) ? value : fallback;
}

function getPostOrderClause(sort) {
  switch (normalizePostSort(sort)) {
    case 'hot':
      return 'p.views DESC, p.likes DESC, p.created_at DESC';
    case 'featured':
      return 'p.is_featured DESC, p.is_sticky DESC, p.created_at DESC';
    case 'all':
    case 'latest':
    default:
      return 'p.created_at DESC';
  }
}

function getPublicPostWhere(alias = 'p') {
  return `${alias}.status = 'published' AND ${alias}.review_status = 'approved'`;
}

function buildAccessiblePostQueryParts(currentUser = null, {
  postAlias = 'p',
  categoryAlias = 'c',
  grantAlias = 'cag',
  purchaseAlias = 'pp',
  includeCategoryJoin = true
} = {}) {
  const isAdmin = String(currentUser?.role || '') === 'admin';
  const baseWhere = `${postAlias}.status = 'published' AND ${postAlias}.review_status = 'approved'`;

  if (isAdmin) {
    return {
      joinSql: includeCategoryJoin
        ? ` LEFT JOIN categories ${categoryAlias} ON ${postAlias}.category_id = ${categoryAlias}.id`
        : '',
      whereSql: baseWhere,
      params: []
    };
  }

  const userId = Math.max(0, Number(currentUser?.id) || 0);
  const userLevel = Math.max(0, Number(currentUser?.level) || 0);
  const userIsVip = isVipMembershipActive(currentUser);
  const categoryJoinSql = includeCategoryJoin
    ? ` LEFT JOIN categories ${categoryAlias} ON ${postAlias}.category_id = ${categoryAlias}.id`
    : '';

  return {
    joinSql: `${categoryJoinSql}
               LEFT JOIN post_purchases ${purchaseAlias} ON ${purchaseAlias}.post_id = ${postAlias}.id AND ${purchaseAlias}.user_id = ?
               LEFT JOIN category_access_grants ${grantAlias} ON ${grantAlias}.category_id = ${categoryAlias}.id AND ${grantAlias}.user_id = ?`,
    whereSql: `${baseWhere} AND (
      ${categoryAlias}.access_type = 'public'
      OR (${categoryAlias}.required_level <= ? AND (
        ${categoryAlias}.access_type = 'vip' AND ? = 1 AND ${categoryAlias}.vip_level_required <= ?
        OR ${categoryAlias}.access_type = 'paid' AND ${grantAlias}.id IS NOT NULL
      ))
    ) AND (
      ${postAlias}.access_type = 'public'
      OR (${postAlias}.access_type = 'vip' AND ? = 1)
      OR (${postAlias}.access_type = 'paid' AND ${purchaseAlias}.id IS NOT NULL)
      OR (${postAlias}.user_id = ?)
    )`,
    params: [userId, userId, userLevel, userIsVip ? 1 : 0, userLevel, userIsVip ? 1 : 0, userId]
  };
}

async function loadShuffledPosts(pool, {
  currentUser = null,
  limit = 10,
  sampleSize = 40,
  orderBy = 'p.created_at DESC',
  whereSql = getPublicPostWhere('p'),
  joinSql = '',
  params = []
} = {}) {
  const safeLimit = Math.max(1, Number(limit) || 10);
  const safeSampleSize = Math.max(safeLimit, Number(sampleSize) || 40);
  const queryParams = Array.isArray(params) ? params.slice() : [];
  if (queryParams.length === 0 && currentUser && Number(currentUser.id) > 0) {
    queryParams.push(Number(currentUser.id));
  }

  const query = `SELECT p.*, u.username, u.nickname, u.avatar
                 FROM posts p
                 LEFT JOIN users u ON p.user_id = u.id
                 ${joinSql}
                 WHERE ${whereSql}
                 ORDER BY ${orderBy}
                 LIMIT ?`;
  const [rows] = await pool.query(query, [...queryParams, safeSampleSize]);
  return shuffleArray(rows).slice(0, safeLimit);
}

module.exports = {
  shuffleArray,
  buildPostCardSelect,
  buildCommentCountJoin,
  buildCacheKey,
  inlineNumericSql,
  buildAccessScopeKey,
  getCachedFragment,
  clearCachedFragments,
  normalizePostSort,
  getPostOrderClause,
  getPublicPostWhere,
  buildAccessiblePostQueryParts,
  loadShuffledPosts,
};
