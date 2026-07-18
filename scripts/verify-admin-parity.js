#!/usr/bin/env node
/**
 * 静态验收：确认一体化后台 /admin/app 覆盖旧版 /admin 的功能入口与 API。
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const bundleRaw = fs.readFileSync(path.join(root, 'admin-react/dist/app.js'), 'utf8');
// esbuild may emit \uXXXX escapes; normalize for string checks
const bundle = bundleRaw.replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const content = fs.readFileSync(path.join(root, 'routes/admin/content.js'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

const requiredPages = [
  ['仪表盘', 'dashboard'],
  ['用户管理', 'users'],
  ['帖子管理', 'posts'],
  ['板块管理', 'categories'],
  ['内容审核', 'moderation'],
  ['宣传奖励', 'promo'],
  ['封禁管理', 'bans'],
  ['兑换码', 'redeemCodes'],
  ['邀请码', 'inviteCodes'],
  ['原币管理', 'originalCoins'],
  ['广告位管理', 'ads'],
  ['支付订单', 'payments'],
  ['公告管理', 'announcements'],
  ['帮助管理', 'help'],
  ['权限管理', 'permissions'],
  ['全服奖励', 'rewards'],
  ['系统设置', 'settings']
];

const requiredApis = [
  '/api/admin/dashboard',
  '/api/admin/users',
  '/api/admin/posts',
  '/api/admin/categories',
  '/api/admin/category-access/grants',
  '/api/admin/bans',
  '/api/admin/promo-requests',
  '/api/admin/redeem-codes',
  '/api/admin/invite-codes',
  '/api/admin/original-coins/adjust',
  '/api/admin/ads',
  '/api/admin/payments/orders',
  '/api/admin/announcements',
  '/api/admin/help',
  '/api/admin/permissions',
  '/api/admin/rewards',
  '/api/admin/settings',
  '/api/admin/moderation/forbidden-words',
  '/api/admin/post-reviews',
  '/api/admin/posts/',
  '/api/admin/post-reports/'
];

const backendFiles = [
  'routes/admin/content.js',
  'routes/admin/original-coins.js',
  'routes/admin/dashboard-api.js',
  'routes/admin/users/list.js',
  'routes/admin/users/delete.js',
  'routes/admin/posts/list.js',
  'routes/admin/admin-react.js',
  'admin-react/src/AdminApp.jsx',
  'admin-react/dist/app.js',
  'views/admin-react.ejs'
];

let failed = 0;
function check(name, ok, detail) {
  if (ok) console.log('✓', name);
  else { console.error('✗', name, detail || ''); failed++; }
}

for (const [label, key] of requiredPages) {
  check(`页面 ${label}`, bundle.includes(label) && bundle.includes(`"${key}"`) || bundle.includes(`'${key}'`) || bundle.includes(`key: "${key}"`) || bundle.includes(key), 'missing in bundle');
}

for (const api of requiredApis) {
  check(`API 引用 ${api}`, bundle.includes(api), 'missing in React bundle');
}

for (const f of backendFiles) {
  check(`文件存在 ${f}`, fs.existsSync(path.join(root, f)));
}

check('原币路由已注册', content.includes('original-coins'));
check('app.js 注入 addOriginalCoins', appJs.includes('addOriginalCoins'));
check('app.js 注入 cleanupUserAssociations', appJs.includes('cleanupUserAssociations'));
check('一体化后台路由 /admin/app', fs.readFileSync(path.join(root, 'routes/admin/admin-react.js'), 'utf8').includes('/admin/app'));
check('旧侧栏链接一体化后台', fs.readFileSync(path.join(root, 'views/admin/_sidebar.ejs'), 'utf8').includes('/admin/app'));
check('旧版 /admin 重定向一体化', fs.readFileSync(path.join(root, 'routes/admin/dashboard.js'), 'utf8').includes('/admin/app'));
check('导航管理后台指向 /admin/app', fs.readFileSync(path.join(root, 'views/nav.ejs'), 'utf8').includes('/admin/app'));

const badPatterns = [
  'var announcements = React.useState',
  'var articles = React.useState',
  'form[0].title',
  'loading[0]',
  'msg[0]',
  'editing[0]',
  'data[0].recentRewards'
];
const srcDir = path.join(root, 'admin-react/src/pages');
for (const p of badPatterns) {
  let hitFile = null;
  for (const file of fs.readdirSync(srcDir)) {
    const t = fs.readFileSync(path.join(srcDir, file), 'utf8');
    if (t.includes(p)) { hitFile = file; break; }
  }
  check(`无残留状态 bug: ${p}`, !hitFile, hitFile || '');
}

// feature parity map vs old admin
const oldFeatures = {
  '仪表盘审核/举报/违禁词': ['/api/admin/posts/', '/review/approve', '/api/admin/post-reports/', 'forbidden-words'],
  '用户详情操作': ['/api/admin/users/', 'disable-login', 'set-vip', 'set-exp', 'set-balance-points', 'reset-password', 'reset-security', 'notify'],
  '帖子置顶加精隐藏删除移动': ['/sticky', '/featured', '/hide', 'delete-post', 'move-category'],
  '分类授权': ['category-access/grant', 'category-access/grants'],
  '模块页：封禁/公告/帮助/权限/奖励': ['/api/admin/bans', '/api/admin/announcements', '/api/admin/help', '/api/admin/permissions', '/api/admin/rewards'],
  '新能力：邀请码/原币': ['/api/admin/invite-codes', '/api/admin/original-coins/adjust']
};
for (const [name, needles] of Object.entries(oldFeatures)) {
  const ok = needles.every((n) => bundle.includes(n));
  check(`功能覆盖 ${name}`, ok, needles.filter((n) => !bundle.includes(n)).join(','));
}

if (failed) {
  console.error(`\n验收失败: ${failed} 项未通过`);
  process.exit(1);
}
console.log('\n静态验收通过：一体化后台功能入口与 API 覆盖旧版管理能力。');
