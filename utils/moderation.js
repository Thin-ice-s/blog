const moderationSynonyms = require('../modules/search/utils/synonyms');

const DEFAULT_FORBIDDEN_WORDS = [
  '色情', '成人视频', '自拍偷拍', '约炮', '裸聊', '裸照', '成人视频下载', '色情网', '色情网盘', '黄网',
  '赌博', '博彩', '下注', '返水', '棋牌作弊', '彩票预测', '六合彩', '赌球', '代开', '洗钱',
  '诈骗', '钓鱼', '木马', '病毒', '黑客', '刷单', '跑分', '套现', '假冒', '伪造',
  '违禁', '毒品', '枪支', '爆炸物', '恐怖主义', '极端主义', '邪教',
  '代办', '中介费', '兼职群', '引流', '加微信', '加V', 'VX', '私聊', '群发', '广告', '推广'
];

function normalizeModerationText(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u200b-\u200d\uFEFF]/g, '')
    .trim();
}

function compactModerationText(value) {
  return normalizeModerationText(value)
    .replace(/[^\p{L}\p{N}\p{Script=Han}]+/gu, '');
}

const moderationSynonymIndex = new Map();
let moderationSynonymIndexReady = false;

function ensureModerationSynonymIndex() {
  if (moderationSynonymIndexReady) return;
  moderationSynonymIndexReady = true;

  const entries = moderationSynonyms && typeof moderationSynonyms === 'object'
    ? Object.entries(moderationSynonyms)
    : [];

  for (const [rawKey, rawValues] of entries) {
    const group = new Set();
    const addToken = (token) => {
      const normalized = normalizeModerationText(token);
      const compact = compactModerationText(token);
      if (normalized) group.add(normalized);
      if (compact) group.add(compact);
    };

    addToken(rawKey);
    if (Array.isArray(rawValues)) {
      rawValues.forEach(addToken);
    }

    const linkedGroups = [];
    for (const token of group) {
      const existing = moderationSynonymIndex.get(token);
      if (existing && !linkedGroups.includes(existing)) {
        linkedGroups.push(existing);
      }
    }

    for (const existingGroup of linkedGroups) {
      for (const token of existingGroup) {
        group.add(token);
      }
    }

    for (const token of group) {
      moderationSynonymIndex.set(token, group);
    }
  }
}

function getModerationVariants(word) {
  ensureModerationSynonymIndex();
  const variants = new Set();
  const normalized = normalizeModerationText(word);
  const compact = compactModerationText(word);

  const addVariant = (value) => {
    const normalizedValue = normalizeModerationText(value);
    const compactValue = compactModerationText(value);
    if (normalizedValue) variants.add(normalizedValue);
    if (compactValue) variants.add(compactValue);
  };

  addVariant(normalized);
  addVariant(compact);

  const linkedGroups = [];
  for (const token of [normalized, compact]) {
    const existing = moderationSynonymIndex.get(token);
    if (existing && !linkedGroups.includes(existing)) {
      linkedGroups.push(existing);
    }
  }

  for (const group of linkedGroups) {
    for (const token of group) {
      addVariant(token);
    }
  }

  if (compact.length >= 4) {
    variants.add(compact.slice(0, Math.max(2, compact.length - 1)));
    variants.add(compact.slice(1));
  }

  return Array.from(variants).filter(Boolean);
}

function normalizeForbiddenWordsInput(value) {
  const seen = new Set();
  const words = [];
  for (const rawWord of String(value || '')
    .split(/[\s,，;；|]+/)
    .map(word => word.trim())
    .filter(Boolean)) {
    const key = compactModerationText(rawWord) || normalizeModerationText(rawWord);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    words.push(rawWord);
  }
  return words;
}

function detectForbiddenWords(text, forbiddenWords = []) {
  if (!Array.isArray(forbiddenWords) || forbiddenWords.length === 0) {
    return [];
  }

  const source = normalizeModerationText(text);
  const compactSource = compactModerationText(text);
  if (!source && !compactSource) {
    return [];
  }

  const matches = [];
  const seen = new Set();
  for (const word of forbiddenWords) {
    const normalized = normalizeModerationText(word);
    if (!normalized) continue;

    const variants = getModerationVariants(normalized);
    const hit = variants.some(variant => {
      const compactVariant = compactModerationText(variant);
      return (variant && source.includes(variant)) || (compactVariant && compactSource.includes(compactVariant));
    });

    if (hit && !seen.has(normalized)) {
      seen.add(normalized);
      matches.push(String(word).trim());
    }
  }
  return matches;
}

function getReviewDeadline(minutes = 30) {
  return new Date(Date.now() + Math.max(1, Number(minutes) || 30) * 60 * 1000);
}

async function getForbiddenWordList(pool) {
  const [rows] = await pool.query(
    "SELECT DISTINCT TRIM(word) AS word FROM forbidden_words WHERE is_active = 1 ORDER BY word ASC"
  );
  const dbWords = rows.map(row => row.word).filter(Boolean);
  const merged = new Map();
  for (const word of [...DEFAULT_FORBIDDEN_WORDS, ...dbWords]) {
    const normalized = compactModerationText(word) || normalizeModerationText(word);
    if (!normalized || merged.has(normalized)) continue;
    merged.set(normalized, String(word).trim());
  }
  return Array.from(merged.values());
}

module.exports = {
  normalizeForbiddenWordsInput,
  normalizeModerationText,
  compactModerationText,
  ensureModerationSynonymIndex,
  getModerationVariants,
  detectForbiddenWords,
  getReviewDeadline,
  getForbiddenWordList,
  DEFAULT_FORBIDDEN_WORDS,
};
