function createAccessControlHelpers({
  pool,
  app,
  routeCache,
  clearFragmentCache
} = {}) {
  const isLogin = (req, res, next) => {
    if (req.session.user) {
      next();
    } else {
      res.redirect('/login');
    }
  };

  const isAdmin = (req, res, next) => {
    if (req.session.user && (req.session.user.role === 'admin' || req.session.user.adminFromEnv === true)) {
      next();
    } else {
      if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api/')) {
        return res.status(403).json({ success: false, message: '没有权限执行此操作' });
      }
      res.status(403).render('error', { message: '你没有权限访问这个页面' });
    }
  };

  function hasPermission(permissionCode) {
    return async (req, res, next) => {
      try {
        if (req.session.user && (req.session.user.role === 'admin' || req.session.user.adminFromEnv === true)) {
          return next();
        }
        if (!pool || !req.session?.user?.id) {
          return res.status(403).json({ success: false, message: '没有权限执行此操作' });
        }

        const [perms] = await pool.query(
          'SELECT p.code FROM user_permissions up ' +
          'JOIN permissions p ON up.permission_id = p.id ' +
          'WHERE up.user_id = ?',
          [req.session.user.id]
        );

        const userCodes = perms.map(p => p.code);
        if (userCodes.includes(permissionCode)) {
          return next();
        }

        res.status(403).json({ success: false, message: '没有权限执行此操作' });
      } catch (err) {
        console.error('权限检查失败', err.message);
        res.status(500).json({ success: false, message: '权限检查失败' });
      }
    };
  }

  const clearSearchCache = () => {
    if (app?.searchService && typeof app.searchService.clearCache === 'function') {
      app.searchService.clearCache();
    }
    if (routeCache && typeof routeCache.clear === 'function') {
      routeCache.clear();
    }
    if (typeof clearFragmentCache === 'function') {
      clearFragmentCache();
    }
  };

  return {
    isLogin,
    isAdmin,
    hasPermission,
    clearSearchCache,
  };
}

module.exports = {
  createAccessControlHelpers,
};
