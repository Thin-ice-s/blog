// 模块加载器：自动扫描 modules/*/index.js，加载模块的 routes、hooks 和视图目录

const fs = require('fs');
const path = require('path');

function collectRoutes(app) {
  const stack = app && app._router && Array.isArray(app._router.stack) ? app._router.stack : [];
  const routes = [];

  for (const layer of stack) {
    if (!layer.route || !layer.route.path) continue;
    const methods = Object.keys(layer.route.methods || {});
    for (const method of methods) {
      routes.push({
        method: method.toUpperCase(),
        path: layer.route.path,
      });
    }
  }

  return routes;
}

/**
 * 扫描并加载模块。
 * 模块可以注册导航、侧边栏、banner、脚本、样式和 hooks。
 */
function loadModules(app, pool, helpers) {
  const modulesDir = __dirname;

  if (!fs.existsSync(modulesDir)) {
    console.log('⚠️ 模块目录不存在，跳过加载');
    return;
  }

  // 初始化模块注册容器，供各模块在 init() 中写入
  app.moduleNavItems = [];
  app.moduleAdminNavItems = [];
  app.moduleSidebarItems = [];
  app.moduleBanners = [];
  app.moduleScripts = [];
  app.moduleStyles = [];
  app.hooks = app.hooks || {};
  app.moduleHookNames = [
    'onCommentCreated', 'onPostCreated', 'onUserRegister',
    'onPostDelete', 'onCommentDelete', 'onUserLogin'
  ];
  app.moduleHookNames.forEach(name => {
    if (!app.hooks[name]) app.hooks[name] = [];
  });

  // 给 helpers 注入注册方法，供模块 init() 调用
  helpers.registerNavItem = (item) => {
    app.moduleNavItems.push(item);
  };

  helpers.registerAdminNavItem = (item) => {
    app.moduleAdminNavItems.push(item);
  };

  helpers.registerSidebarWidget = (widget) => {
    app.moduleSidebarItems.push(widget);
  };

  helpers.registerBanner = (banner) => {
    app.moduleBanners.push(banner);
  };

  helpers.registerHook = (name, fn) => {
    if (!app.hooks[name]) app.hooks[name] = [];
    app.hooks[name].push(fn);
  };

  helpers.addScript = (src) => {
    app.moduleScripts.push(src);
  };

  helpers.addStyle = (href) => {
    app.moduleStyles.push(href);
  };

  // 让模块注册的数据进入全局模板上下文
  app.use((req, res, next) => {
    res.locals.moduleNavItems = app.moduleNavItems || [];
    res.locals.moduleAdminNavItems = app.moduleAdminNavItems || [];
    res.locals.moduleBanners = app.moduleBanners || [];
    res.locals.moduleScripts = app.moduleScripts || [];
    res.locals.moduleStyles = app.moduleStyles || [];
    next();
  });

  // 扫描并加载模块目录
  const entries = fs.readdirSync(modulesDir, { withFileTypes: true });
  const folders = entries.filter(e => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'loader');

  for (const folder of folders) {
    const indexPath = path.join(modulesDir, folder.name, 'index.js');
    if (!fs.existsSync(indexPath)) continue;

    // 如果模块提供 views 目录，就自动加入模板搜索路径
    const modViewDir = path.join(modulesDir, folder.name, 'views');
    if (fs.existsSync(modViewDir)) {
      const currentViews = app.get('views');
      if (Array.isArray(currentViews)) {
        if (!currentViews.includes(modViewDir)) {
          app.set('views', [...currentViews, modViewDir]);
        }
      } else {
        app.set('views', [currentViews, modViewDir]);
      }
    }

    try {
      const mod = require(indexPath);
      if (typeof mod.init === 'function') {
        mod.init(app, pool, helpers);
        console.log(`✅ 模块已加载: ${folder.name}`);
      } else {
        console.warn(`⚠️  模块 ${folder.name} 的 index.js 未导出 init 函数`);
      }
    } catch (err) {
      console.error(`❌ 加载模块 ${folder.name} 失败:`, err.message);
    }
  }

  setImmediate(() => {
    const currentRoutes = collectRoutes(app);
    const seen = new Map();
    const duplicates = [];

    currentRoutes.forEach((route, index) => {
      const key = `${route.method} ${route.path}`;
      if (seen.has(key)) {
        duplicates.push({ key, firstIndex: seen.get(key), duplicateIndex: index });
      } else {
        seen.set(key, index);
      }
    });

    if (duplicates.length > 0) {
      console.warn('⚠️ 检测到重复路由定义，后注册的处理器会覆盖前者:');
      duplicates.forEach(({ key, firstIndex, duplicateIndex }) => {
        const first = currentRoutes[firstIndex];
        const second = currentRoutes[duplicateIndex];
        console.warn(` - ${key} (stack #${firstIndex} -> #${duplicateIndex})`);
        if (first && second) {
          console.warn(`   first: ${first.method} ${first.path}`);
          console.warn(`   later: ${second.method} ${second.path}`);
        }
      });
    }
  });
}

module.exports = { loadModules };
