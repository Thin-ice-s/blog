const { createAdminAuth } = require('../shared');
const {
  fetchAiModelList,
  normalizeAiProviderName
} = require('../../../utils/ai-moderation');

function cloneAiSettings(settings = {}) {
  try {
    return JSON.parse(JSON.stringify(settings || {}));
  } catch {
    return {};
  }
}

function buildAiModelFetchSettings(baseSettings, body = {}) {
  const merged = cloneAiSettings(baseSettings);
  const moderation = merged.moderation = merged.moderation || {};
  const ai = moderation.ai = moderation.ai || {};
  const provider = normalizeAiProviderName(
    body.provider || body.aiProvider || body.primaryProvider || ai.primaryProvider || 'deepseek'
  );
  const providerSettings = provider === 'thirdparty'
    ? (ai.thirdparty = ai.thirdparty || {})
    : (ai.deepseek = ai.deepseek || {});
  const source = body.providerConfig && typeof body.providerConfig === 'object'
    ? body.providerConfig
    : body;

  if (source.apiKey !== undefined) providerSettings.apiKey = source.apiKey;
  if (source.baseUrl !== undefined) providerSettings.baseUrl = source.baseUrl;
  if (source.model !== undefined) providerSettings.model = source.model;
  if (source.enabled !== undefined) providerSettings.enabled = source.enabled;
  if (source.timeoutMs !== undefined) ai.timeoutMs = source.timeoutMs;
  if (source.primaryProvider !== undefined) ai.primaryProvider = source.primaryProvider;
  if (source.fallbackProvider !== undefined) ai.fallbackProvider = source.fallbackProvider;

  return { settings: merged, provider };
}

function registerAdminAiModelRoutes(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const loadSettings = typeof helpers.loadSettings === 'function' ? helpers.loadSettings : () => ({});

  app.post('/api/admin/moderation/ai-models', isAdmin, async (req, res) => {
    try {
      const { settings, provider } = buildAiModelFetchSettings(loadSettings(), req.body || {});
      const result = await fetchAiModelList({ settings, provider });
      return res.json({
        success: true,
        provider: result.provider,
        baseUrl: result.baseUrl,
        selectedModel: result.selectedModel,
        models: result.models
      });
    } catch (err) {
      const status = Number(err.status || err.statusCode || 500);
      const message = status === 401 || status === 403
        ? '模型列表拉取失败，请检查 API Key / 权限'
        : (err && err.message ? err.message : '获取模型列表失败');
      return res.status(status).json({
        success: false,
        message
      });
    }
  });
}

module.exports = registerAdminAiModelRoutes;
