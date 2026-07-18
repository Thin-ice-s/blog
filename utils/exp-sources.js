const EXP_SOURCE_DEFINITIONS = [
  {
    key: 'daily_login',
    label: '每日登录',
    group: '自动发放',
    description: '用户登录成功后自动发放经验。',
    defaultReward: 2,
    defaultDailyLimit: 1,
    editableReward: true,
    editableDailyLimit: true,
  },
  {
    key: 'create_post',
    label: '发布帖子',
    group: '自动发放',
    description: '帖子创建并通过审核后发放经验。',
    defaultReward: 20,
    defaultDailyLimit: 5,
    editableReward: true,
    editableDailyLimit: true,
  },
  {
    key: 'create_comment',
    label: '发表回复',
    group: '自动发放',
    description: '发表评论或回复后自动发放经验。',
    defaultReward: 5,
    defaultDailyLimit: 10,
    editableReward: true,
    editableDailyLimit: true,
  },
  {
    key: 'post_liked',
    label: '帖子获赞',
    group: '自动发放',
    description: '帖子收到点赞后自动奖励作者。',
    defaultReward: 3,
    defaultDailyLimit: 20,
    editableReward: true,
    editableDailyLimit: true,
  },
  {
    key: 'promo_reward',
    label: '活动审核发放',
    group: '审核发放',
    description: '推广申请通过时按审核结果发放经验。',
    defaultReward: 0,
    defaultDailyLimit: 0,
    editableReward: false,
    editableDailyLimit: false,
  },
  {
    key: 'global_reward',
    label: '全站发放',
    group: '手工发放',
    description: '管理员向全站用户批量发放经验。',
    defaultReward: 0,
    defaultDailyLimit: 0,
    editableReward: false,
    editableDailyLimit: false,
  },
  {
    key: 'admin_reward',
    label: '单用户发放',
    group: '手工发放',
    description: '管理员向单个用户手工发放经验。',
    defaultReward: 0,
    defaultDailyLimit: 0,
    editableReward: false,
    editableDailyLimit: false,
  },
];

function toNonNegativeInteger(value, fallback = 0, { allowInfinity = false } = {}) {
  if (allowInfinity && (value === Infinity || value === 'Infinity')) {
    return Infinity;
  }

  const parsed = Number.parseInt(value, 10);
  if (Number.isInteger(parsed) && parsed >= 0) {
    return parsed;
  }

  const fallbackValue = Number.parseInt(fallback, 10);
  if (Number.isInteger(fallbackValue) && fallbackValue >= 0) {
    return fallbackValue;
  }

  return 0;
}

function createDefaultExpSourceSettings() {
  return EXP_SOURCE_DEFINITIONS.reduce((acc, definition) => {
    acc[definition.key] = {
      enabled: true,
      reward: Number.isInteger(definition.defaultReward) ? definition.defaultReward : 0,
      dailyLimit: Number.isInteger(definition.defaultDailyLimit) ? definition.defaultDailyLimit : 0,
    };
    return acc;
  }, {});
}

function normalizeExpSourceSettings(expSources = {}, legacyRewards = {}, legacyDailyLimits = {}) {
  const sourceMap = expSources && typeof expSources === 'object' ? expSources : {};
  const rewardMap = legacyRewards && typeof legacyRewards === 'object' ? legacyRewards : {};
  const limitMap = legacyDailyLimits && typeof legacyDailyLimits === 'object' ? legacyDailyLimits : {};
  const normalized = createDefaultExpSourceSettings();

  for (const definition of EXP_SOURCE_DEFINITIONS) {
    const rawSource = sourceMap[definition.key] && typeof sourceMap[definition.key] === 'object'
      ? sourceMap[definition.key]
      : {};

    normalized[definition.key] = {
      enabled: rawSource.enabled === undefined ? true : Boolean(rawSource.enabled),
      reward: toNonNegativeInteger(
        rawSource.reward ?? rewardMap[definition.key],
        definition.defaultReward
      ),
      dailyLimit: toNonNegativeInteger(
        rawSource.dailyLimit ?? limitMap[definition.key],
        definition.defaultDailyLimit,
        { allowInfinity: true }
      ),
    };
  }

  for (const [key, value] of Object.entries(sourceMap)) {
    if (normalized[key]) continue;
    if (value && typeof value === 'object') {
      normalized[key] = {
        enabled: value.enabled === undefined ? true : Boolean(value.enabled),
        reward: toNonNegativeInteger(value.reward, 0),
        dailyLimit: toNonNegativeInteger(value.dailyLimit, 0, { allowInfinity: true }),
      };
    }
  }

  return normalized;
}

function buildLegacyExpSettingsFromSources(expSources = {}) {
  const rewards = {};
  const limits = {};
  const sourceMap = expSources && typeof expSources === 'object' ? expSources : {};

  for (const definition of EXP_SOURCE_DEFINITIONS) {
    const source = sourceMap[definition.key] || {};
    rewards[definition.key] = toNonNegativeInteger(source.reward, definition.defaultReward);
    const limitValue = toNonNegativeInteger(source.dailyLimit, definition.defaultDailyLimit, { allowInfinity: true });
    limits[definition.key] = Number.isFinite(limitValue) ? limitValue : 0;
  }

  return {
    expRewards: rewards,
    expDailyLimits: limits,
  };
}

function findExpSourceDefinition(action) {
  return EXP_SOURCE_DEFINITIONS.find((definition) => definition.key === action) || null;
}

module.exports = {
  EXP_SOURCE_DEFINITIONS,
  createDefaultExpSourceSettings,
  normalizeExpSourceSettings,
  buildLegacyExpSettingsFromSources,
  findExpSourceDefinition,
};
