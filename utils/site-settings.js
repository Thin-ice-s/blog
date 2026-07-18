const fs = require('fs');
const path = require('path');
const {
  createDefaultExpSourceSettings,
  normalizeExpSourceSettings,
  buildLegacyExpSettingsFromSources,
} = require('./exp-sources');

const SETTINGS_FILE = path.join(__dirname, '..', 'config', 'settings.json');
const SETTINGS_CACHE_TTL_MS = 3000;

const settingsCacheState = {
  value: null,
  mtimeMs: 0,
  expiresAt: 0,
};

function createDefaultAdSlot() {
  return {
    enabled: false,
    mediaType: 'image',
    image: '',
    video: '',
    url: '',
    title: '',
  };
}

const AD_PLACEMENT_DEFINITIONS = [
  { key: 'home_left', label: '首页左侧广告位', page: '首页', description: '首页左侧栏顶部广告卡片' },
  { key: 'home_right', label: '首页右侧广告位', page: '首页', description: '首页右侧栏顶部广告卡片' },
  { key: 'hot_sidebar_top', label: '热榜侧栏广告位 A', page: '热榜页', description: '热榜页侧栏第一个广告位' },
  { key: 'hot_sidebar_bottom', label: '热榜侧栏广告位 B', page: '热榜页', description: '热榜页侧栏第二个广告位' },
  { key: 'categories_top', label: '分类页顶部广告位', page: '分类页', description: '分类页列表上方横幅广告' },
  { key: 'categories_sidebar', label: '分类页侧栏广告位', page: '分类页', description: '分类页侧栏广告卡片' },
  { key: 'post_sidebar_top', label: '帖子页侧栏广告位 A', page: '帖子详情页', description: '帖子详情页侧栏第一个广告位' },
  { key: 'post_sidebar_bottom', label: '帖子页侧栏广告位 B', page: '帖子详情页', description: '帖子详情页侧栏第二个广告位' },
];

const AD_PLACEMENT_KEYS = AD_PLACEMENT_DEFINITIONS.map((item) => item.key);

function normalizeAdPlacement(slot = {}) {
  const rawMediaType = String(slot.mediaType || '').toLowerCase();
  const hasVideoUrl = Boolean(slot.video || slot.videoUrl);
  const mediaType = rawMediaType === 'video' || hasVideoUrl ? 'video' : 'image';

  return {
    enabled: Boolean(slot.enabled),
    mediaType,
    image: String(slot.image || slot.imageUrl || '').trim(),
    video: String(slot.video || slot.videoUrl || '').trim(),
    url: String(slot.url || slot.link || '').trim(),
    title: String(slot.title || '').trim(),
  };
}

function createDefaultAdPlacements() {
  return AD_PLACEMENT_KEYS.reduce((acc, key) => {
    acc[key] = createDefaultAdSlot();
    return acc;
  }, {});
}

function normalizeAdPlacements(settings = {}) {
  const placements = createDefaultAdPlacements();
  const placementsSource = settings.adPlacements && typeof settings.adPlacements === 'object'
    ? settings.adPlacements
    : (settings.site && typeof settings.site.adPlacements === 'object' ? settings.site.adPlacements : {});
  const legacySlots = Array.isArray(settings.adSlots) ? settings.adSlots : [];
  const legacySlot = settings.adSlot && typeof settings.adSlot === 'object' ? settings.adSlot : null;

  for (const key of AD_PLACEMENT_KEYS) {
    if (placementsSource[key]) {
      placements[key] = normalizeAdPlacement(placementsSource[key]);
    }
  }

  const hasAnyPlacement = AD_PLACEMENT_KEYS.some((key) => placementsSource[key]);
  if (!hasAnyPlacement) {
    const fallbackSlots = [legacySlot, ...legacySlots].filter(Boolean);
    for (let i = 0; i < AD_PLACEMENT_KEYS.length; i += 1) {
      if (fallbackSlots[i]) {
        placements[AD_PLACEMENT_KEYS[i]] = normalizeAdPlacement(fallbackSlots[i]);
      }
    }
  }

  return placements;
}

function legacyAdSlotsToPlacements(adSlots = [], adSlot = null) {
  const legacySlots = [];
  if (adSlot && typeof adSlot === 'object') {
    legacySlots.push(adSlot);
  }
  if (Array.isArray(adSlots)) {
    legacySlots.push(...adSlots);
  }

  const placements = createDefaultAdPlacements();
  for (let i = 0; i < AD_PLACEMENT_KEYS.length; i += 1) {
    if (legacySlots[i]) {
      placements[AD_PLACEMENT_KEYS[i]] = normalizeAdPlacement(legacySlots[i]);
    }
  }
  return placements;
}

function getActiveAdSlotsFromPlacements(placements = {}) {
  return AD_PLACEMENT_KEYS.map((key) => placements[key] || createDefaultAdSlot());
}

function shuffleAdSlotsByPriority(slots = []) {
  return [...slots]
    .filter(Boolean)
    .sort((a, b) => {
      const priorityDiff = (Number(b.priority) || 0) - (Number(a.priority) || 0);
      if (priorityDiff !== 0) return priorityDiff;
      return Math.random() - 0.5;
    });
}

function getDefaultSettings() {
  return {
    email: { provider: '', from: '', password: '', smtpHost: 'smtp.qq.com', smtpPort: 465 },
    code: { expire: 300, length: 6, verify: 1 },
    registration: { inviteRequired: false, inviteCode: '' },
    site: {
      name: '论坛社区',
      desc: '一个基于 Node.js + Express 的中文论坛系统。',
      pageSize: 20,
      logo: '',
      publicUrl: '',
      copyright: '',
      filingName: '',
      filingNumber: '',
      filingCert: '',
      filingUrl: '',
      adEnabled: false,
      adSlots: [createDefaultAdSlot(), createDefaultAdSlot()],
      adSlot: createDefaultAdSlot(),
      adPlacements: createDefaultAdPlacements(),
    },
    emailTemplate: { content: '' },
    commerce: {
      rechargeEnabled: true,
      pointsPerYuan: 10,
      rechargeMinAmountYuan: 1,
      vipMonthlyPriceYuan: 5,
      vipPackageMonths: [1, 3, 6, 12],
      vipPackageDiscountText: '按月开通，到期自动失效。',
      purchaseNotice: '付费内容购买后可永久查看。',
      rechargeNotice: '充值到账积分后可用于购买付费内容。',
      expSources: createDefaultExpSourceSettings(),
      expRewards: {
        create_post: 20,
        create_comment: 5,
        daily_login: 2,
        post_liked: 3,
      },
      expDailyLimits: {
        create_post: 5,
        create_comment: 10,
        daily_login: 1,
        post_liked: 20,
      },
      wechat: {
        enabled: false,
        merchantName: '',
        merchantId: '',
        qrCode: '',
        note: '',
      },
      alipay: {
        enabled: false,
        merchantName: '',
        merchantId: '',
        qrCode: '',
        note: '',
        appId: '',
        privateKey: '',
        alipayPublicKey: '',
        gatewayUrl: 'https://openapi.alipay.com/gateway.do',
        notifyPath: '/api/alipay/notify',
        returnPath: '/recharge/result',
        signType: 'RSA2',
        keyType: 'PKCS8',
      },
      hupijiao: {
        enabled: false,
        appId: '',
        appSecret: '',
        attach: 'forum_recharge'
      },
    },
    moderation: {
      ai: {
        enabled: false,
        primaryProvider: 'deepseek',
        fallbackProvider: 'thirdparty',
        deepseek: {
          enabled: true,
          apiKey: '',
          baseUrl: 'https://api.deepseek.com',
          model: 'deepseek-chat',
        },
        thirdparty: {
          enabled: false,
          apiKey: '',
          baseUrl: '',
          model: '',
        },
        autoApprove: false,
        rejectThreshold: 85,
        pendingThreshold: 45,
        timeoutMs: 12000,
      },
    },
friendLinks: [],
    adFeatureEnabled: false,
    adEnabled: false,
    adSlots: [createDefaultAdSlot(), createDefaultAdSlot()],
    adSlot: createDefaultAdSlot(),
    adPlacements: createDefaultAdPlacements(),
  };
}

function mergeSettings(base = {}, patch = {}) {
  const merged = {
    ...base,
    ...patch,
    email: { ...(base.email || {}), ...((patch && patch.email) || {}) },
    code: { ...(base.code || {}), ...((patch && patch.code) || {}) },
    registration: { ...(base.registration || {}), ...((patch && patch.registration) || {}) },
    site: { ...(base.site || {}), ...((patch && patch.site) || {}) },
    emailTemplate: { ...(base.emailTemplate || {}), ...((patch && patch.emailTemplate) || {}) },
    commerce: {
      ...(base.commerce || {}),
      ...((patch && patch.commerce) || {}),
      expSources: {
        ...((base.commerce && base.commerce.expSources) || {}),
        ...(((patch && patch.commerce) || {}).expSources || {}),
      },
    },
    friendLinks: Array.isArray(patch.friendLinks)
      ? patch.friendLinks
      : (Array.isArray(base.friendLinks) ? base.friendLinks : []),
  };

  if ((patch && patch.adPlacements === undefined) && (patch && (patch.adSlots || patch.adSlot))) {
    merged.adPlacements = legacyAdSlotsToPlacements(patch.adSlots || [], patch.adSlot || null);
    merged.site = {
      ...(merged.site || {}),
      adPlacements: merged.adPlacements,
    };
  }

  merged.commerce = {
    ...(base.commerce || {}),
    ...((patch && patch.commerce) || {}),
    expSources: {
      ...((base.commerce && base.commerce.expSources) || {}),
      ...(((patch && patch.commerce) || {}).expSources || {}),
    },
    expRewards: {
      ...((base.commerce && base.commerce.expRewards) || {}),
      ...(((patch && patch.commerce) || {}).expRewards || {}),
    },
    expDailyLimits: {
      ...((base.commerce && base.commerce.expDailyLimits) || {}),
      ...(((patch && patch.commerce) || {}).expDailyLimits || {}),
    },
    wechat: {
      ...((base.commerce && base.commerce.wechat) || {}),
      ...(((patch && patch.commerce) || {}).wechat || {}),
    },
    alipay: {
      ...((base.commerce && base.commerce.alipay) || {}),
      ...(((patch && patch.commerce) || {}).alipay || {}),
    },
  };

  return merged;
}

function normalizeSettings(settings = {}) {
  const defaults = getDefaultSettings();
  const legacyAdSlot = settings.adSlot && typeof settings.adSlot === 'object' ? settings.adSlot : {};
  const adPlacements = normalizeAdPlacements(settings);
  const commerceSource = settings.commerce || {};
  const normalizedExpSources = normalizeExpSourceSettings(
    commerceSource.expSources || {},
    commerceSource.expRewards || {},
    commerceSource.expDailyLimits || {}
  );
  const legacyExpSettings = buildLegacyExpSettingsFromSources(normalizedExpSources);

  const normalized = {
    ...defaults,
    ...settings,
    email: { ...defaults.email, ...(settings.email || {}) },
    code: { ...defaults.code, ...(settings.code || {}) },
    registration: {
      ...defaults.registration,
      ...((settings && settings.registration) || {}),
      ...(((settings && settings.site) || {}).registration || {}),
    },
    site: { ...defaults.site, ...(settings.site || {}) },
    emailTemplate: { ...defaults.emailTemplate, ...(settings.emailTemplate || {}) },
    commerce: {
      ...defaults.commerce,
      ...commerceSource,
      expSources: normalizedExpSources,
      expRewards: {
        ...defaults.commerce.expRewards,
        ...legacyExpSettings.expRewards,
      },
      expDailyLimits: {
        ...defaults.commerce.expDailyLimits,
        ...legacyExpSettings.expDailyLimits,
      },
      wechat: { ...defaults.commerce.wechat, ...((commerceSource && commerceSource.wechat) || {}) },
      alipay: { ...defaults.commerce.alipay, ...((commerceSource && commerceSource.alipay) || {}) },
      hupijiao: { ...defaults.commerce.hupijiao, ...((commerceSource && commerceSource.hupijiao) || {}) },
    },
    moderation: {
      ...(defaults.moderation || {}),
      ...((settings && settings.moderation) || {}),
      ai: {
        ...((defaults.moderation && defaults.moderation.ai) || {}),
        ...((((settings && settings.moderation) || {}).ai) || {}),
        deepseek: {
          ...(((defaults.moderation && defaults.moderation.ai) || {}).deepseek || {}),
          ...(((((settings && settings.moderation) || {}).ai) || {}).deepseek || {}),
        },
        thirdparty: {
          ...(((defaults.moderation && defaults.moderation.ai) || {}).thirdparty || {}),
          ...(((((settings && settings.moderation) || {}).ai) || {}).thirdparty || {}),
        },
      },
    },
    friendLinks: Array.isArray(settings.friendLinks) ? settings.friendLinks : [],
  };

  normalized.adFeatureEnabled = Boolean(
    settings.adFeatureEnabled ??
    settings.adEnabled ??
    settings.site?.adFeatureEnabled ??
    settings.site?.adEnabled ??
    legacyAdSlot.enabled ??
    false
  );
  normalized.adEnabled = normalized.adFeatureEnabled;
  normalized.adPlacements = adPlacements;
  normalized.adSlots = getActiveAdSlotsFromPlacements(adPlacements);
  normalized.adSlot = adPlacements.home_left || normalizeAdPlacement(legacyAdSlot);

  normalized.site.adFeatureEnabled = normalized.adFeatureEnabled;
  normalized.site.adEnabled = normalized.adFeatureEnabled;
  normalized.site.adSlots = normalized.adSlots;
  normalized.site.adSlot = normalized.adSlot;
  normalized.site.adPlacements = normalized.adPlacements;

  return normalized;
}

function loadSettings() {
  try {
    const now = Date.now();
    if (settingsCacheState.value && settingsCacheState.expiresAt > now) {
      return settingsCacheState.value;
    }

    const stat = fs.statSync(SETTINGS_FILE);
    if (settingsCacheState.value && settingsCacheState.mtimeMs === stat.mtimeMs) {
      settingsCacheState.expiresAt = now + SETTINGS_CACHE_TTL_MS;
      return settingsCacheState.value;
    }

    const data = fs.readFileSync(SETTINGS_FILE, 'utf8');
    const normalized = normalizeSettings(JSON.parse(data));
    settingsCacheState.value = normalized;
    settingsCacheState.mtimeMs = stat.mtimeMs;
    settingsCacheState.expiresAt = now + SETTINGS_CACHE_TTL_MS;
    return normalized;
  } catch (err) {
    return normalizeSettings(getDefaultSettings());
  }
}

function saveSettings(settings) {
  const currentSettings = loadSettings();
  const normalizedSettings = normalizeSettings(mergeSettings(currentSettings, settings));
  if (normalizedSettings.site && normalizedSettings.site.name) {
    try {
      Buffer.from(normalizedSettings.site.name, 'utf8').toString('utf8');
    } catch (e) {
      normalizedSettings.site.name = '论坛社区';
    }
  }
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(normalizedSettings, null, 2), 'utf8');
  try {
    const stat = fs.statSync(SETTINGS_FILE);
    settingsCacheState.value = normalizedSettings;
    settingsCacheState.mtimeMs = stat.mtimeMs;
    settingsCacheState.expiresAt = Date.now() + SETTINGS_CACHE_TTL_MS;
  } catch (_) {
    settingsCacheState.value = normalizedSettings;
    settingsCacheState.mtimeMs = Date.now();
    settingsCacheState.expiresAt = Date.now() + SETTINGS_CACHE_TTL_MS;
  }
}

module.exports = {
  SETTINGS_FILE,
  SETTINGS_CACHE_TTL_MS,
  AD_PLACEMENT_DEFINITIONS,
  createDefaultAdSlot,
  createDefaultAdPlacements,
  normalizeAdPlacement,
  normalizeAdPlacements,
  legacyAdSlotsToPlacements,
  getActiveAdSlotsFromPlacements,
  shuffleAdSlotsByPriority,
  getDefaultSettings,
  mergeSettings,
  normalizeSettings,
  loadSettings,
  saveSettings,
};
