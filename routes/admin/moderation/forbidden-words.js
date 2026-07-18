const { createAdminAuth } = require('../shared');

function registerAdminForbiddenWordRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const normalizeForbiddenWordsInput = typeof helpers.normalizeForbiddenWordsInput === 'function'
    ? helpers.normalizeForbiddenWordsInput
    : (value) => String(value || '')
      .split(/[\n,，、\s]+/)
      .map(item => item.trim())
      .filter(Boolean);

  app.get('/api/admin/moderation/forbidden-words', isAdmin, async (req, res) => {
    try {
      const [rows] = await pool.query(
        'SELECT id, word, is_active, created_at, updated_at FROM forbidden_words ORDER BY word ASC'
      );
      res.json({
        success: true,
        words: rows || [],
        text: (rows || []).map(item => item.word).join(' ')
      });
    } catch (err) {
      res.status(500).json({ success: false, message: '获取违禁词失败' });
    }
  });

  app.post('/api/admin/moderation/forbidden-words', isAdmin, async (req, res) => {
    const body = req.body || {};
    const source = body.words ?? body.text ?? '';
    const words = normalizeForbiddenWordsInput(source);
    try {
      await pool.query('DELETE FROM forbidden_words');
      if (words.length > 0) {
        const values = words.map(word => [word, 1]);
        await pool.query('INSERT INTO forbidden_words (word, is_active) VALUES ?', [values]);
      }
      res.json({ success: true, message: `已保存 ${words.length} 个违禁词` });
    } catch (err) {
      res.status(500).json({ success: false, message: '保存违禁词失败' });
    }
  });
}

module.exports = registerAdminForbiddenWordRoutes;
