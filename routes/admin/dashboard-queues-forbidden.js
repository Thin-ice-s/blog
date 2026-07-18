const { DEFAULT_FORBIDDEN_WORDS } = require('../../utils/moderation');

async function loadAdminDashboardForbiddenWords(pool) {
  const [rows] = await pool.query("SELECT word FROM forbidden_words WHERE is_active = 1 ORDER BY word ASC");
  const merged = new Map();
  for (const word of [...DEFAULT_FORBIDDEN_WORDS, ...(rows || []).map(row => row.word)]) {
    const value = String(word || '').trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (!merged.has(key)) merged.set(key, { word: value });
  }
  return Array.from(merged.values());
}

module.exports = {
  loadAdminDashboardForbiddenWords
};
