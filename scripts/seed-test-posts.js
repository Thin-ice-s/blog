// 清理旧帖子 + 创建积木式测试帖子
// 运行: node scripts/seed-test-posts.js

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');

async function run() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0
  });

  try {
    // 1. 获取管理员和分类
    const [admins] = await pool.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (admins.length === 0) { console.log('❌ 未找到管理员'); return; }
    const adminId = admins[0].id;

    const [cats] = await pool.query('SELECT id FROM categories ORDER BY id');
    const catId = (cats.length > 0) ? cats[0].id : null;

    // 2. 删除没有 blocks 的旧帖子（种子数据）
    const [delResult] = await pool.query("DELETE FROM posts WHERE blocks IS NULL OR blocks = ''");
    console.log(`✅ 已删除 ${delResult.affectedRows} 个旧帖子（无 blocks 的种子数据）`);

    // 3. 插入带积木的测试帖子
    const testPosts = [
      {
        title: '🚀 Node.js 性能优化实战指南',
        blocks: [
          { id: 1, type: 'title', content: '前言', level: 2 },
          { id: 2, type: 'text', content: 'Node.js 作为后端运行时，性能优化是每个开发者必须掌握的技能。本文从实际项目出发，分享 5 个立竿见影的优化策略。' },
          { id: 3, type: 'title', content: '1. 使用连接池管理数据库', level: 2 },
          { id: 4, type: 'text', content: '每次请求都创建新连接是大忌。使用 mysql2 的连接池功能，复用数据库连接，可以显著降低延迟。\n\n```javascript\nconst pool = mysql.createPool({\n  host: \'localhost\',\n  connectionLimit: 10,\n  waitForConnections: true\n});\n```' },
          { id: 5, type: 'image', imageUrl: 'https://picsum.photos/800/400?random=1', caption: '连接池 vs 单连接 性能对比', imageScale: 100 },
          { id: 6, type: 'title', content: '2. 合理使用缓存', level: 2 },
          { id: 7, type: 'text', content: '热点数据用内存缓存（如 Redis 或 Node 内存 Map），减少数据库查询压力。对于不经常变化的配置数据，可以缓存 5-10 分钟。' },
          { id: 8, type: 'code', content: 'const cache = new Map();\n\nasync function getSettings() {\n  if (cache.has(\'settings\')) {\n    return cache.get(\'settings\');\n  }\n  const settings = await db.query(\'SELECT * FROM settings\');\n  cache.set(\'settings\', settings);\n  setTimeout(() => cache.delete(\'settings\'), 300000);\n  return settings;\n}', language: 'javascript' },
          { id: 9, type: 'divider' },
          { id: 10, type: 'title', content: '总结', level: 3 },
          { id: 11, type: 'text', content: '性能优化是一个持续的过程。建议在生产环境中使用 APM 工具监控性能指标，找出真正的瓶颈后再针对性地优化。' },
          { id: 12, type: 'vote', question: '你常用的 Node.js 框架是？', options: ['Express.js', 'Koa.js', 'NestJS', 'Fastify', '其他'] },
          { id: 13, type: 'file', fileUrl: '/uploads/images/node_perf_checklist.pdf', fileName: 'Node.js 性能检查清单.pdf', requireExp: 10, replyOnly: false }
        ],
        views: 1580, likes: 42
      },
      {
        title: '🎨 现代 CSS 布局完全指南',
        blocks: [
          { id: 1, type: 'title', content: 'Flexbox vs Grid', level: 2 },
          { id: 2, type: 'text', content: 'CSS 布局已经进入了 Flexbox 和 Grid 的时代。这篇文章通过对比示例帮你彻底掌握这两种布局方式。' },
          { id: 3, type: 'title', content: 'Flexbox 示例', level: 2 },
          { id: 4, type: 'image', imageUrl: 'https://picsum.photos/800/400?random=2', caption: 'Flexbox 三栏布局效果', imageScale: 90 },
          { id: 5, type: 'text', content: 'Flexbox 适合一维布局（行或列）。上面的图片展示了使用 flex 实现的三栏自适应布局。' },
          { id: 6, type: 'code', content: '.container {\n  display: flex;\n  gap: 16px;\n}\n.item {\n  flex: 1;\n  padding: 20px;\n  background: #f5f5f5;\n  border-radius: 8px;\n}', language: 'css' },
          { id: 7, type: 'title', content: 'Grid 示例', level: 3 },
          { id: 8, type: 'text', content: 'Grid 适合二维布局（行和列同时控制）。下面是一个典型的产品展示网格：' },
          { id: 9, type: 'table', headers: ['属性', 'Flexbox', 'Grid'], rows: [['维度', '一维', '二维'], ['适用场景', '导航/居中/等分', '整体页面布局'], ['浏览器支持', '≥ IE11', '≥ Edge 16']] },
          { id: 10, type: 'compare', leftImage: 'https://picsum.photos/400/300?random=3', rightImage: 'https://picsum.photos/400/300?random=4', leftCaption: 'Flexbox - 一维弹性布局', rightCaption: 'Grid - 二维网格布局' },
          { id: 11, type: 'divider' },
          { id: 12, type: 'text', content: '掌握了这两种布局方式，你再也不需要面对传统 float 布局带来的各种坑了！' }
        ],
        views: 920, likes: 28
      },
      {
        title: '🐳 Docker 容器化部署从零到一',
        blocks: [
          { id: 1, type: 'title', content: '为什么需要 Docker？', level: 2 },
          { id: 2, type: 'text', content: '环境不一致是开发中最令人头疼的问题之一。「在我电脑上能跑」不应该成为借口。Docker 通过容器化解决了这个问题。' },
          { id: 3, type: 'title', content: 'Dockerfile 示例', level: 2 },
          { id: 4, type: 'code', content: 'FROM node:18-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nEXPOSE 3000\nCMD ["node", "app.js"]', language: 'dockerfile' },
          { id: 5, type: 'video', videoUrl: 'https://www.bilibili.com/video/BV1gW411W7pS' },
          { id: 6, type: 'text', content: '上面的视频详细讲解了 Docker 的核心概念：镜像、容器、数据卷和网络。强烈推荐初学者观看。' },
          { id: 7, type: 'title', content: '常用命令速查', level: 3 },
          { id: 8, type: 'table', headers: ['命令', '说明', '示例'], rows: [['docker build', '构建镜像', 'docker build -t myapp .'], ['docker run', '运行容器', 'docker run -p 3000:3000 myapp'], ['docker ps', '查看容器', 'docker ps -a'], ['docker compose', '多容器管理', 'docker compose up -d']] },
          { id: 9, type: 'file', fileUrl: 'https://docker-curriculum.com/', fileName: 'Docker 官方入门教程', requireExp: 0, replyOnly: false }
        ],
        views: 2340, likes: 67
      },
      {
        title: '📊 数据库索引优化策略',
        blocks: [
          { id: 1, type: 'title', content: '索引的本质', level: 2 },
          { id: 2, type: 'text', content: '索引是数据库查询加速的核心手段。本质上它是一棵 B+ 树，以空间换时间。但索引不是越多越好，错误的索引反而会拖慢写入性能。' },
          { id: 3, type: 'title', content: '索引类型对比', level: 2 },
          { id: 4, type: 'table', headers: ['索引类型', '适用场景', '注意事项'], rows: [['主键索引', '唯一标识行', '每表只能一个'], ['唯一索引', '保证字段唯一性', '允许 NULL'], ['普通索引', '加速查询', '无唯一要求'], ['全文索引', '文本搜索', '仅 MyISAM/InnoDB'], ['复合索引', '多条件查询', '最左前缀原则']] },
          { id: 5, type: 'image', imageUrl: 'https://picsum.photos/800/400?random=5', caption: 'B+ 树索引结构示意图', imageScale: 95 },
          { id: 6, type: 'code', content: '-- 查看查询是否使用索引\nEXPLAIN SELECT * FROM users WHERE email = \'test@example.com\';\n\n-- 创建复合索引\nALTER TABLE posts ADD INDEX idx_user_cat (user_id, category_id);', language: 'sql' },
          { id: 7, type: 'title', content: '索引优化的黄金法则', level: 3 },
          { id: 8, type: 'text', content: '1. 为 WHERE 和 JOIN 的字段建索引\n2. 区分度高的字段优先\n3. 避免在索引列上使用函数\n4. 用 EXPLAIN 验证索引使用情况\n5. 监控慢查询日志（slow_query_log）' },
          { id: 9, type: 'vote', question: '你遇到最多的慢查询原因是？', options: ['缺少索引', '索引选择错误', '数据量过大', 'SQL 写法不当', '服务器配置不足'] }
        ],
        views: 1870, likes: 53
      },
      {
        title: '💡 2024 年前端趋势年终盘点',
        blocks: [
          { id: 1, type: 'title', content: '年度关键词', level: 2 },
          { id: 2, type: 'text', content: '2024 年前端圈发生了很多大事：React Server Components 全面落地、Vue 3 成为默认、Astro 异军突起...让我们一一盘点。' },
          { id: 3, type: 'title', content: 'React Server Components (RSC)', level: 2 },
          { id: 4, type: 'text', content: 'RSC 标志着 React 从纯客户端框架向服务端-客户端混合架构的转变。Next.js App Router 已经全面拥抱 RSC。' },
          { id: 5, type: 'image', imageUrl: 'https://picsum.photos/800/400?random=6', caption: 'React Server Components 架构图', imageScale: 85 },
          { id: 6, type: 'title', content: 'Vue 3 生态成熟', level: 3 },
          { id: 7, type: 'text', content: 'Nuxt 3、Pinia、Vite 构成了 Vue 3 的黄金三角。Vue 的渐进式设计让它在中小团队中特别受欢迎。' },
          { id: 8, type: 'compare', leftImage: 'https://picsum.photos/400/300?random=7', rightImage: 'https://picsum.photos/400/300?random=8', leftCaption: 'React 生态图谱', rightCaption: 'Vue 生态图谱' },
          { id: 9, type: 'title', content: '你认为呢？', level: 3 },
          { id: 10, type: 'vote', question: '2025 你更看好哪个框架？', options: ['React + Next.js', 'Vue + Nuxt', 'Svelte + SvelteKit', 'Solid.js', 'Astro'] }
        ],
        views: 3100, likes: 89
      },
      {
        title: '🔧 Git 高级操作备忘录',
        blocks: [
          { id: 1, type: 'title', content: '日常用不到的 Git 操作', level: 2 },
          { id: 2, type: 'text', content: '这些 Git 命令你可能不常用，但关键时刻能救命。建议收藏。' },
          { id: 3, type: 'code', content: '# 交互式变基\n# 合并/修改/删除历史提交\ngit rebase -i HEAD~3\n\n# 二分查找定位 bug\ngit bisect start\ngit bisect bad\ngit bisect good <commit-hash>\n\n# 从历史中恢复文件\ngit checkout <commit-hash> -- file.js', language: 'bash' },
          { id: 4, type: 'file', fileUrl: '/uploads/images/git_cheatsheet.pdf', fileName: 'Git 速查表.pdf', requireExp: 5, replyOnly: true },
          { id: 5, type: 'table', headers: ['场景', '命令', '危险等级'], rows: [['修改上次 commit', 'git commit --amend', '低'], ['撤销推送', 'git revert HEAD', '低'], ['丢弃本地修改', 'git reset --hard', '⚠️ 高'], ['强制推送', 'git push --force', '🔥 极高']] },
          { id: 6, type: 'divider' },
          { id: 7, type: 'text', content: '⚠️ 注意：`git reset --hard` 和 `git push --force` 会永久丢失数据，使用前务必三思！' },
          { id: 8, type: 'video', videoUrl: 'https://www.youtube.com/watch?v=yscQq5Z1H4I' }
        ],
        views: 4500, likes: 112
      }
    ];

    for (const p of testPosts) {
      const plainText = p.blocks.filter(b => b.type === 'text').map(b => b.content).join('').substring(0, 200);
      await pool.query(
        `INSERT INTO posts (title, content, blocks, cover_image, user_id, category_id, views, likes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, DATE_SUB(NOW(), INTERVAL FLOOR(RAND() * 7) DAY))`,
        [p.title, plainText, JSON.stringify(p.blocks), null, adminId, catId, p.views, p.likes]
      );
    }

    console.log(`✅ 成功插入 ${testPosts.length} 个积木式测试帖子！`);
    console.log('   包含模块: 标题, 文字, 图片, 视频, 投票, 文件, 分割线, 代码, 对比, 表格');

  } catch (err) {
    console.error('❌ 出错:', err.message);
    console.error(err);
  }

  await pool.end();
}

run();
