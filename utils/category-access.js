const { isVipMembershipActive } = require('./commerce-core');

function normalizeCategoryAccessType(raw) {
  const value = String(raw || '').trim().toLowerCase();
  return ['public', 'vip', 'paid'].includes(value) ? value : 'public';
}

function getCategoryAccessDisplayLabel(category = {}) {
  const accessType = normalizeCategoryAccessType(category.access_type);
  const requiredLevel = Math.max(0, Number(category.required_level || 0));
  const vipLevelRequired = Math.max(0, Number(category.vip_level_required || 0));
  const price = Math.max(0, Number(category.price || 0));

  if (accessType === 'public') {
    return '公开板块';
  }

  if (accessType === 'vip') {
    return vipLevelRequired > 0 ? 'VIP Lv.' + vipLevelRequired + '+' : 'VIP 板块';
  }

  if (accessType === 'paid') {
    return price > 0 ? '付费 ' + price + ' 积分' : '付费资源';
  }

  return requiredLevel > 0 ? 'Lv.' + requiredLevel + '+' : '公开板块';
}

function buildCategoryAccessMeta(category = {}, currentUser = null, hasPaidAccess = false) {
  const accessType = normalizeCategoryAccessType(category.access_type);
  const requiredLevel = Math.max(0, Number(category.required_level || 0));
  const vipLevelRequired = Math.max(0, Number(category.vip_level_required || 0));
  const price = Math.max(0, Number(category.price || 0));
  const isAdmin = String(currentUser?.role || '') === 'admin';
  const userLevel = Math.max(0, Number(currentUser?.level || 0));
  const userIsVip = isVipMembershipActive(currentUser);

  let canAccess = isAdmin;
  let reason = '';

  if (!canAccess) {
    if (accessType === 'public') {
      canAccess = true;
    } else if (accessType === 'vip') {
      if (userLevel < requiredLevel) {
        reason = `需要达到 Lv.${requiredLevel} 才能访问`;
      } else if (!currentUser) {
        reason = '登录后可访问 VIP 板块';
      } else if (!userIsVip) {
        reason = '该板块仅限 VIP 会员访问';
      } else if (vipLevelRequired > 0 && userLevel < vipLevelRequired) {
        reason = `VIP 等级不足，需要达到 Lv.${vipLevelRequired}`;
      } else {
        canAccess = true;
      }
    } else if (accessType === 'paid') {
      if (userLevel < requiredLevel) {
        reason = '需要达到 Lv.' + requiredLevel + ' 才能访问';
      } else if (!currentUser) {
        reason = price > 0 ? '登录后可支付 ' + price + ' 积分开通' : '登录后可开通访问权限';
      } else if (hasPaidAccess) {
        canAccess = true;
      } else {
        reason = price > 0 ? '需要支付 ' + price + ' 积分开通' : '需要先开通该板块访问权限';
      }
    } else {
      canAccess = true;
    }
  }

  if (!canAccess && !reason) {
    if (userLevel < requiredLevel) {
      reason = '需要达到 Lv.' + requiredLevel + ' 才能访问';
    } else if (accessType === 'vip') {
      if (!currentUser) {
        reason = '登录后可访问 VIP 板块';
      } else if (!userIsVip) {
        reason = '该板块仅限 VIP 会员访问';
      } else if (vipLevelRequired > 0 && userLevel < vipLevelRequired) {
        reason = 'VIP 等级不足，需要达到 Lv.' + vipLevelRequired;
      } else {
        canAccess = true;
      }
    }
  }

  return {
    access_type: accessType,
    access_label: getCategoryAccessDisplayLabel(category),
    can_access: canAccess,
    access_reason: reason,
    required_level: requiredLevel,
    vip_level_required: vipLevelRequired,
    price,
    has_paid_access: Boolean(hasPaidAccess)
  };
}

const categoryAccessGrantCache = new Map();

async function loadCategoryAccessGrantSet(pool, userId, categoryIds = []) {
  const safeUserId = Math.max(0, Number(userId) || 0);
  const uniqueCategoryIds = Array.from(new Set(
    Array.isArray(categoryIds)
      ? categoryIds.map(id => Math.max(0, Number(id) || 0)).filter(id => id > 0)
      : []
  ));

  if (!safeUserId || uniqueCategoryIds.length === 0) {
    return new Set();
  }

  const cacheKey = `category-access-grants::${safeUserId}::${uniqueCategoryIds.join(',')}`;
  const cached = categoryAccessGrantCache.get(cacheKey);
  const now = Date.now();
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const placeholders = uniqueCategoryIds.map(() => '?').join(',');
  const [rows] = await pool.query(
    `SELECT category_id FROM category_access_grants
     WHERE user_id = ? AND category_id IN (${placeholders})`,
    [safeUserId, ...uniqueCategoryIds]
  );
  const value = new Set((rows || []).map(row => Number(row.category_id)));
  categoryAccessGrantCache.set(cacheKey, { value, expiresAt: now + 15000 });
  return value;
}

module.exports = {
  normalizeCategoryAccessType,
  getCategoryAccessDisplayLabel,
  buildCategoryAccessMeta,
  loadCategoryAccessGrantSet,
};
