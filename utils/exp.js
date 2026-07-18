const { loadSettings } = require('./site-settings');
const {
  EXP_SOURCE_DEFINITIONS,
  findExpSourceDefinition,
} = require('./exp-sources');

function createExpHelpers({
  pool,
  loadSettings: injectedLoadSettings,
  calculateLevel,
} = {}) {
  const resolveSettings = typeof injectedLoadSettings === 'function' ? injectedLoadSettings : loadSettings;

  function getConfiguredExpSource(action) {
    const settings = typeof resolveSettings === 'function' ? resolveSettings() : {};
    const commerce = settings.commerce || {};
    const definition = findExpSourceDefinition(action);
    const source = commerce.expSources && typeof commerce.expSources === 'object'
      ? (commerce.expSources[action] || {})
      : {};
    const rewardFallback = definition ? definition.defaultReward : 0;
    const limitFallback = definition ? definition.defaultDailyLimit : Infinity;
    const rewardValue = Number(source.reward ?? commerce.expRewards?.[action] ?? rewardFallback);
    const limitValue = Number(source.dailyLimit ?? commerce.expDailyLimits?.[action] ?? limitFallback);
    const enabled = source.enabled === undefined
      ? (definition ? Boolean(rewardValue > 0 || definition.key === action) : true)
      : Boolean(source.enabled);

    return {
      key: action,
      label: definition?.label || action,
      group: definition?.group || '其他',
      description: definition?.description || '',
      enabled,
      reward: Number.isFinite(rewardValue) && rewardValue >= 0 ? Math.trunc(rewardValue) : Math.trunc(rewardFallback) || 0,
      dailyLimit: Number.isFinite(limitValue) && limitValue > 0 ? Math.floor(limitValue) : Infinity,
      definition,
    };
  }

  function isConfiguredExpEnabled(action) {
    return getConfiguredExpSource(action).enabled !== false;
  }

  function getConfiguredExpReward(action, fallback = 0) {
    const source = getConfiguredExpSource(action);
    if (Number.isFinite(source.reward) && source.reward >= 0) {
      return source.reward;
    }
    const fallbackReward = Number(fallback);
    return Number.isFinite(fallbackReward) && fallbackReward >= 0 ? Math.trunc(fallbackReward) : 0;
  }

  function getConfiguredExpDailyLimit(action, fallback = Infinity) {
    const source = getConfiguredExpSource(action);
    if (Number.isFinite(source.dailyLimit) && source.dailyLimit > 0) {
      return Math.floor(source.dailyLimit);
    }
    const fallbackLimit = Number(fallback);
    return Number.isFinite(fallbackLimit) && fallbackLimit > 0 ? Math.floor(fallbackLimit) : Infinity;
  }

  async function checkDailyExpLimit(userId, action, limit) {
    const effectiveLimit = Number.isFinite(Number(limit)) && Number(limit) > 0
      ? Math.floor(Number(limit))
      : getConfiguredExpDailyLimit(action, Infinity);
    if (!Number.isFinite(effectiveLimit) || !pool) {
      return true;
    }

    const [logs] = await pool.query(
      'SELECT COUNT(*) as count FROM exp_logs ' +
      'WHERE user_id = ? AND action = ? AND DATE(created_at) = CURDATE()',
      [userId, action]
    );
    return logs[0].count < effectiveLimit;
  }

  async function addExp(userId, action, exp, description, options = {}) {
    if (!pool) {
      return { gained: false, reason: 'db_unavailable' };
    }

    try {
      const source = getConfiguredExpSource(action);
      if (!source.enabled) {
        return { gained: false, reason: 'disabled' };
      }

      const reward = Number.isFinite(Number(exp))
        ? Math.trunc(Number(exp))
        : getConfiguredExpReward(action, 0);
      if (!Number.isFinite(reward) || reward <= 0) {
        return { gained: false, reason: 'disabled' };
      }

      if (!options.skipDailyLimit) {
        const limit = getConfiguredExpDailyLimit(action, Infinity);
        const canEarn = await checkDailyExpLimit(userId, action, limit);
        if (!canEarn) {
          return { gained: false, reason: 'daily_limit' };
        }
      }

      await pool.query(
        'INSERT INTO exp_logs (user_id, action, exp_change, description) VALUES (?, ?, ?, ?)',
        [userId, action, reward, description]
      );

      const [userRows] = await pool.query('SELECT exp, level FROM users WHERE id = ?', [userId]);
      if (!userRows || userRows.length === 0) {
        return { gained: false, reason: 'user_not_found' };
      }

      const currentExp = Number(userRows[0].exp || 0);
      const currentLevel = Number(userRows[0].level || 1);
      const newExp = currentExp + reward;
      const newLevel = typeof calculateLevel === 'function'
        ? calculateLevel(newExp)
        : Math.floor(newExp / 100) + 1;

      await pool.query('UPDATE users SET exp = ?, level = ? WHERE id = ?', [newExp, newLevel, userId]);

      return { gained: true, expChange: reward, oldLevel: currentLevel, newLevel };
    } catch (err) {
      return { gained: false, reason: 'error' };
    }
  }

  return {
    EXP_SOURCE_DEFINITIONS,
    getConfiguredExpSource,
    isConfiguredExpEnabled,
    getConfiguredExpReward,
    getConfiguredExpDailyLimit,
    checkDailyExpLimit,
    addExp,
  };
}

module.exports = {
  createExpHelpers,
};
