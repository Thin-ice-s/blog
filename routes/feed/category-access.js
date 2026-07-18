function getDefaultCategory() {
  return {
    id: 'all',
    name: '全部帖子',
    icon: '📄',
    description: '浏览全部公开帖子',
    color: '#667eea'
  };
}

function getAdPlacements(settings = {}, createDefaultAdPlacements = () => ({})) {
  const adFeatureEnabled = Boolean(
    settings.adFeatureEnabled ||
    settings.adEnabled ||
    settings.site?.adFeatureEnabled ||
    settings.site?.adEnabled
  );
  if (!adFeatureEnabled) {
    return createDefaultAdPlacements();
  }
  return settings.adPlacements || settings.site?.adPlacements || createDefaultAdPlacements();
}

async function loadCategoryAccessDetails(pool, categoryId, user, loadCategoryAccessGrantSet, buildCategoryAccessMeta) {
  const [rows] = await pool.query(
    'SELECT id, name, description, icon, color, sort_order, required_level, access_type, vip_level_required, price, created_at FROM categories WHERE id = ?',
    [categoryId]
  );

  if (!rows || rows.length === 0) {
    return { notFound: true };
  }

  const category = rows[0];
  const paidAccessSet = await loadCategoryAccessGrantSet(pool, user?.id, [category.id]);
  const accessMeta = buildCategoryAccessMeta(category, user, paidAccessSet.has(Number(category.id)));

  if (!accessMeta.can_access) {
    return {
      forbidden: true,
      category: {
        ...category,
        ...accessMeta
      },
      accessMeta
    };
  }

  return {
    category: {
      ...category,
      ...accessMeta
    },
    accessMeta
  };
}

module.exports = {
  getDefaultCategory,
  getAdPlacements,
  loadCategoryAccessDetails
};
