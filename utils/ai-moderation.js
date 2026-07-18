const { normalizeModerationText } = require('./moderation');

function normalizeAiProviderName(provider, fallback = 'deepseek') {
  const value = String(provider || fallback || 'deepseek').toLowerCase();
  return value === 'thirdparty' ? 'thirdparty' : 'deepseek';
}

function getAiModerationConfig(settings = {}) {
  const moderation = settings && settings.moderation ? settings.moderation : {};
  const ai = moderation && moderation.ai ? moderation.ai : {};
  const primaryProvider = normalizeAiProviderName(ai.primaryProvider, 'deepseek');
  const deepseek = ai.deepseek || {};
  const thirdparty = ai.thirdparty || {};
  const primary = primaryProvider === 'thirdparty' ? thirdparty : deepseek;
  return {
    enabled: Boolean(ai.enabled),
    provider: primaryProvider,
    fallbackProvider: normalizeAiProviderName(ai.fallbackProvider, 'thirdparty'),
    apiKey: String(primary.apiKey || '').trim(),
    baseUrl: String(primary.baseUrl || (primaryProvider === 'deepseek' ? 'https://api.deepseek.com' : '')).trim(),
    model: String(primary.model || (primaryProvider === 'deepseek' ? 'deepseek-chat' : '')).trim(),
    timeoutMs: Math.max(3000, Number(ai.timeoutMs) || 12000),
    autoApprove: Boolean(ai.autoApprove),
    rejectThreshold: Number.isFinite(Number(ai.rejectThreshold)) ? Number(ai.rejectThreshold) : 85,
    pendingThreshold: Number.isFinite(Number(ai.pendingThreshold)) ? Number(ai.pendingThreshold) : 45,
    deepseek,
    thirdparty
  };
}

function getAiProviderConfig(settings = {}, provider = 'deepseek') {
  const moderation = settings && settings.moderation ? settings.moderation : {};
  const ai = moderation && moderation.ai ? moderation.ai : {};
  const normalizedProvider = normalizeAiProviderName(provider, ai.primaryProvider || 'deepseek');
  const providerSettings = normalizedProvider === 'thirdparty' ? (ai.thirdparty || {}) : (ai.deepseek || {});

  return {
    provider: normalizedProvider,
    enabled: Boolean(providerSettings.enabled ?? ai.enabled),
    apiKey: String(providerSettings.apiKey || '').trim(),
    baseUrl: String(providerSettings.baseUrl || (normalizedProvider === 'deepseek' ? 'https://api.deepseek.com' : '')).trim(),
    model: String(providerSettings.model || (normalizedProvider === 'deepseek' ? 'deepseek-chat' : '')).trim(),
    timeoutMs: Math.max(3000, Number(ai.timeoutMs) || 12000)
  };
}

function normalizeAiModelList(data) {
  const rawList = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.models)
        ? data.models
        : [];

  const seen = new Set();
  const models = [];
  for (const item of rawList) {
    const id = String(item && (item.id || item.name || item.model) || '').trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    models.push({
      id,
      name: String((item && (item.name || item.display_name || item.displayName)) || id).trim() || id,
      ownedBy: String((item && (item.owned_by || item.ownedBy)) || '').trim(),
      object: String((item && item.object) || '').trim()
    });
  }

  models.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true, sensitivity: 'base' }));
  return models;
}

async function fetchAiModelList({ settings = {}, provider = 'deepseek' } = {}) {
  const cfg = getAiProviderConfig(settings, provider);
  if (!cfg.baseUrl) {
    return { provider: cfg.provider, models: [], selectedModel: cfg.model, baseUrl: cfg.baseUrl };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
  try {
    const headers = { Accept: 'application/json' };
    if (cfg.apiKey) {
      headers.Authorization = `Bearer ${cfg.apiKey}`;
    }

    const response = await fetch(`${cfg.baseUrl.replace(/\/+$/, '')}/models`, {
      method: 'GET',
      headers,
      signal: controller.signal
    });

    if (!response.ok) {
      const error = new Error(`模型列表请求失败: ${response.status}`);
      error.status = response.status;
      throw error;
    }

    const payload = await response.json();
    const models = normalizeAiModelList(payload).map(model => ({
      ...model,
      selected: Boolean(cfg.model && model.id === cfg.model)
    }));
    return {
      provider: cfg.provider,
      baseUrl: cfg.baseUrl,
      selectedModel: cfg.model,
      models
    };
  } finally {
    clearTimeout(timer);
  }
}

function buildAiModerationPrompt({ title, content, forbiddenWords = [] }) {
  const list = Array.isArray(forbiddenWords) ? forbiddenWords.slice(0, 120) : [];
  return [
    '你是中文社区内容审核助手。',
    '请只返回 JSON，不要输出额外说明。',
    'JSON 格式：{"action":"approve|pending|reject","score":0-100,"reason":"简短中文原因","matched":["词1","词2"]}',
    '判断规则：',
    '1. approve 表示可直接通过。',
    '2. pending 表示存在风险但无法直接定性，交给人工。',
    '3. reject 表示明确违规。',
    `帖子标题：${normalizeModerationText(title) || title || ''}`,
    `帖子正文：${normalizeModerationText(content) || content || ''}`,
    list.length > 0 ? `已知违禁词参考：${list.join('、')}` : '已知违禁词参考：无',
  ].join('\n');
}

function parseAiModerationResponse(text) {
  const raw = String(text || '').trim();
  if (!raw) {
    return null;
  }
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return null;
  }
  try {
    const parsed = JSON.parse(jsonMatch[0]);
    const action = String(parsed.action || '').toLowerCase();
    const score = Math.max(0, Math.min(100, Number(parsed.score) || 0));
    const reason = String(parsed.reason || '').trim();
    const matched = Array.isArray(parsed.matched) ? parsed.matched.map(item => String(item).trim()).filter(Boolean) : [];
    if (!['approve', 'pending', 'reject'].includes(action)) return null;
    return { action, score, reason, matched };
  } catch {
    return null;
  }
}

async function reviewWithAi({ settings, title, content, forbiddenWords = [] }) {
  const cfg = getAiModerationConfig(settings);
  if (!cfg.enabled || !cfg.apiKey) {
    return null;
  }

  const prompt = buildAiModerationPrompt({ title, content, forbiddenWords });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
  try {
    const response = await fetch(`${cfg.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: cfg.model,
        messages: [
          { role: 'system', content: '你只输出严格 JSON。' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.1
      })
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || '';
    const parsed = parseAiModerationResponse(text);
    if (parsed) return parsed;
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  normalizeAiProviderName,
  getAiModerationConfig,
  getAiProviderConfig,
  normalizeAiModelList,
  fetchAiModelList,
  buildAiModerationPrompt,
  parseAiModerationResponse,
  reviewWithAi
};
