// 搜索增强模块
const synonyms = require('./utils/synonyms');
const Cache = require('./utils/cache');

const searchCache = new Cache(5 * 60 * 1000); // 5 min TTL
const searchIndexVersion = 'v2';

module.exports.init = function (app, pool, helpers) {
  const searchServices = {
    search: (params) => executeSearch(pool, params, helpers),
    suggest: (query, user) => suggestSearch(pool, query, user, helpers),
    clearCache: () => searchCache.clear(),
    touchCache: () => searchCache.clear()
  };

  helpers.searchService = searchServices;
  app.searchService = searchServices;

  // 搜索 API
  app.post('/api/search', async (req, res) => {
    try {
      const { q, page = 1, type = 'all' } = req.body;
      const result = await executeSearch(pool, { q, page, type, user: req.session && req.session.user }, helpers);
      if (!result.success) {
        return res.json(result);
      }
      res.json(result);
    } catch (err) {
      console.error('搜索错误:', err.message, err.stack);
      res.status(500).json({ success: false, message: '搜索失败: ' + err.message });
    }
  });

  // 获取搜索建议
  app.get('/api/search/suggest', async (req, res) => {
    try {
      const { q } = req.query;
      const suggestions = await suggestSearch(pool, q, req.session && req.session.user, helpers);
      res.json({ success: true, suggestions });
    } catch (err) {
      res.json({ success: true, suggestions: [] });
    }
  });
};

async function executeSearch(pool, { q, page = 1, type = 'all', user = null } = {}, helpers = {}) {
  if (!q || !String(q).trim()) {
    return { success: false, message: '请输入搜索关键词' };
  }

  const query = String(q).trim();
  const currentPage = normalizePage(page);
  const searchType = ['all', 'posts', 'users'].includes(type) ? type : 'all';
  const pageSize = 20;
  const offset = (currentPage - 1) * pageSize;

  const normalizedQuery = normalizeQuery(query);
  const canUseCache = !user;
  const cacheKey = `${searchIndexVersion}:${normalizedQuery}:${searchType}:${currentPage}`;
  const cached = canUseCache ? searchCache.get(cacheKey) : null;
  if (cached) {
    return { success: true, ...cached, cached: true };
  }

  const terms = expandTerms(query);
  const fuzzyTerms = buildFuzzyTerms(query, terms);
  const results = { posts: [], users: [], totalPosts: 0, totalUsers: 0 };

  // 搜索帖子
  if (searchType === 'all' || searchType === 'posts') {
    const postResult = await searchPosts(pool, { query, terms, fuzzyTerms, pageSize, offset, user, helpers });
    results.posts = postResult.posts;
    results.totalPosts = postResult.totalPosts;
  }

  // 搜索用户
  if (searchType === 'all' || searchType === 'users') {
    const userResult = await searchUsers(pool, { query, terms, fuzzyTerms });
    results.users = userResult.users;
    results.totalUsers = userResult.totalUsers;
  }

  const responseData = {
    results,
    query,
    terms,
    page: currentPage,
    totalPages: searchType === 'users' ? 1 : (Math.ceil(results.totalPosts / pageSize) || 1),
    searchType
  };

  if (canUseCache) {
    searchCache.set(cacheKey, responseData);
  }
  return { success: true, ...responseData };
}

async function searchPosts(pool, { query, terms, fuzzyTerms, pageSize, offset, user, helpers }) {
  const searchTerms = Array.from(new Set([query, ...(terms || []), ...(fuzzyTerms || [])].map(term => String(term || '').trim()).filter(Boolean)));
  const searchClauses = [];
  const searchParams = [];

  for (const term of searchTerms) {
    searchClauses.push('(p.title LIKE ? OR p.content LIKE ?)');
    searchParams.push(`%${escapeLike(term)}%`, `%${escapeLike(term)}%`);
  }

  const whereSql = searchClauses.length > 0 ? `(${searchClauses.join(' OR ')})` : '1=0';
  const scoreSql = [
    'CASE WHEN p.title = ? THEN 50 ELSE 0 END',
    'CASE WHEN p.title LIKE ? THEN 20 ELSE 0 END',
    'CASE WHEN p.title LIKE ? OR p.content LIKE ? THEN 10 ELSE 0 END',
    'p.is_sticky * 5',
    'p.is_featured * 3',
    'p.likes * 0.2',
    'p.views * 0.02'
  ].join(' + ');
  const scoreParams = [
    query,
    `${escapeLike(query)}%`,
    `%${escapeLike(query)}%`,
    `%${escapeLike(query)}%`
  ];

  const [countRows, postsRows] = await Promise.all([
    pool.query(
      `SELECT COUNT(*) as cnt
       FROM posts p
       WHERE p.status = 'published' AND p.review_status = 'approved' AND ${whereSql}`,
      searchParams
    ),
    pool.query(
      `SELECT p.id, p.user_id, p.category_id, p.title, p.content AS summary, p.cover_image, p.views, p.likes,
        p.is_sticky, p.is_featured, p.created_at, u.username, u.nickname,
        LEFT(REPLACE(REPLACE(COALESCE(p.content, ''), '\r', ' '), '\n', ' '), 180) as excerpt,
        COALESCE(cc.comment_count, 0) as comment_count,
        (${scoreSql}) as search_score
       FROM posts p
       LEFT JOIN users u ON p.user_id = u.id
       LEFT JOIN (SELECT post_id, COUNT(*) AS comment_count FROM comments GROUP BY post_id) cc ON cc.post_id = p.id
       WHERE p.status = 'published' AND p.review_status = 'approved' AND ${whereSql}
       ORDER BY search_score DESC, p.is_sticky DESC, p.is_featured DESC, p.likes DESC, p.created_at DESC
       LIMIT ? OFFSET ?`,
      [...scoreParams, ...searchParams, pageSize, offset]
    )
  ]);

  return { totalPosts: countRows[0].cnt, posts: postsRows[0] };
}

async function searchUsers(pool, { query, terms, fuzzyTerms }) {
  const searchTerms = Array.from(new Set([query, ...(terms || []), ...(fuzzyTerms || [])].map(term => String(term || '').trim()).filter(Boolean)));
  const searchClauses = [];
  const searchParams = [];

  for (const term of searchTerms) {
    searchClauses.push('(u.username LIKE ? OR u.nickname LIKE ? OR u.bio LIKE ?)');
    searchParams.push(`%${escapeLike(term)}%`, `%${escapeLike(term)}%`, `%${escapeLike(term)}%`);
  }

  const whereSql = searchClauses.length > 0 ? `(${searchClauses.join(' OR ')})` : '0=1';
  const scoreSql = [
    'CASE WHEN u.username = ? THEN 40 ELSE 0 END',
    'CASE WHEN u.nickname = ? THEN 30 ELSE 0 END',
    'CASE WHEN u.username LIKE ? OR u.nickname LIKE ? THEN 10 ELSE 0 END',
    'u.level * 0.5'
  ].join(' + ');
  const scoreParams = [
    query,
    query,
    `%${escapeLike(query)}%`,
    `%${escapeLike(query)}%`
  ];

  const [countRows] = await pool.query(
    `SELECT COUNT(*) as cnt
     FROM users u
     WHERE u.status = 'active' AND ${whereSql}`,
    searchParams
  );

  const [users] = await pool.query(
    `SELECT u.id, u.username, u.nickname, u.avatar, u.level, u.bio,
      (${scoreSql}) as search_score
     FROM users u
     WHERE u.status = 'active' AND ${whereSql}
     ORDER BY search_score DESC, u.level DESC, u.id DESC
     LIMIT 10`,
    [...scoreParams, ...searchParams]
  );

  return { totalUsers: countRows[0].cnt, users };
}

async function suggestSearch(pool, q, user = null, helpers = {}) {
  if (!q || String(q).trim().length < 1) return [];

  const like = `%${escapeLike(String(q).trim())}%`;
  const accessParts = helpers && typeof helpers.buildAccessiblePostQueryParts === 'function'
    ? helpers.buildAccessiblePostQueryParts(user, { includeCategoryJoin: true })
    : {
        joinSql: '',
        whereSql: "p.status = 'published' AND p.review_status = 'approved'",
        params: []
      };
  const [posts] = await pool.query(
    `SELECT DISTINCT p.title FROM posts p
     ${accessParts.joinSql}
     WHERE ${accessParts.whereSql} AND p.title LIKE ? LIMIT 5`,
    [...accessParts.params, like]
  );
  const [users] = await pool.query(
    'SELECT username FROM users WHERE username LIKE ? OR nickname LIKE ? LIMIT 5',
    [like, like]
  );

  return [
    ...posts.map(p => p.title),
    ...users.map(u => `@${u.username}`)
  ];
}

function buildFulltextQuery(terms) {
  if (!terms || terms.length === 0) return '';
  const uniqueTerms = [...new Set(terms)].filter(Boolean);
  if (uniqueTerms.length === 0) return '';
  return uniqueTerms.map(t => `+"${escapeFulltext(String(t))}"`).join(' ');
}

function buildFuzzyTerms(query, terms) {
  const source = [query, ...(terms || [])];
  const expanded = new Set();
  source.forEach(term => {
    const clean = String(term).trim();
    if (!clean) return;
    addFuzzyVariants(clean, expanded);
  });
  return Array.from(expanded);
}

function addFuzzyVariants(term, bucket) {
  const base = term.toLowerCase();
  if (!base) return;
  bucket.add(base);

  // 单词和短词保留原文；较长词补充前后缀模糊片段
  if (base.length >= 2) {
    bucket.add(base.slice(0, Math.min(3, base.length)));
    bucket.add(base.slice(Math.max(0, base.length - 3)));
  }

  // 中文/符号词按切片拆分，补充子串匹配
  const chunks = base.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (chunks.length > 1) {
    chunks.forEach(chunk => bucket.add(chunk));
  }

  // 中文串按字符级补充更短匹配，提升“模糊搜索”命中率
  if (/^[\p{Script=Han}]+$/u.test(base) && base.length > 2) {
    bucket.add(base.slice(0, 2));
    bucket.add(base.slice(1));
  }
}

// 同义词扩展
function expandTerms(term) {
  const words = String(term).split(/[\s,，、]+/).filter(Boolean);
  const expanded = new Set();
  words.forEach(w => {
    expanded.add(w);
    const wLower = w.toLowerCase();
    if (synonyms[wLower]) {
      synonyms[wLower].forEach(s => expanded.add(s));
    }
    // 检查是否有关键词包含关系
    for (const [key, vals] of Object.entries(synonyms)) {
      if (vals.includes(wLower) || vals.includes(w)) {
        expanded.add(key);
      }
    }
  });
  return Array.from(expanded);
}

function normalizePage(page) {
  const n = parseInt(page, 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

function normalizeQuery(query) {
  return String(query)
    .trim()
    .toLowerCase()
    .replace(/[\s,，、]+/g, ' ');
}

function escapeLike(str) {
  return String(str).replace(/[%_\\]/g, '\\$&');
}

function escapeFulltext(str) {
  return String(str)
    .replace(/["*+\-()<>~:@]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
