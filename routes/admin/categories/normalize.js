function createCategoryNormalizer(helpers = {}) {
  const normalizeCategoryAccessType = typeof helpers.normalizeCategoryAccessType === 'function'
    ? helpers.normalizeCategoryAccessType
    : (raw) => {
      const value = String(raw || '').trim().toLowerCase();
      return ['public', 'vip', 'paid'].includes(value) ? value : 'public';
    };

  return function normalizeCategoryForm(body = {}) {
    return {
      name: String(body.name || '').trim(),
      description: String(body.description || '').trim(),
      icon: String(body.icon || '📍').trim() || '📍',
      color: String(body.color || '#667eea').trim() || '#667eea',
      sort_order: Math.max(0, Number(body.sort_order) || 0),
      required_level: Math.max(0, Number(body.required_level) || 0),
      access_type: normalizeCategoryAccessType(body.access_type),
      vip_level_required: Math.max(0, Number(body.vip_level_required) || 0),
      price: Math.max(0, Number(body.price) || 0)
    };
  };
}

module.exports = {
  createCategoryNormalizer
};
