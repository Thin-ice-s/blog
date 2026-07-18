const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123456',
    database: process.env.DB_NAME || 'forum',
    waitForConnections: true
  });

  // 1. 删除相关数据
  console.log('🗑️ 清理旧数据...');
  await pool.query('DELETE FROM comments WHERE post_id > 0');
  await pool.query('DELETE FROM post_likes WHERE post_id > 0');
  await pool.query('DELETE FROM favorites WHERE post_id > 0');
  await pool.query('DELETE FROM exp_logs');
  await pool.query('DELETE FROM posts');
  console.log('✅ 旧帖子及相关数据已删除');

  // 2. 插入测试帖子
  console.log('📝 插入测试帖子...');

  const posts = [
    {
      title: '🚀 论坛新功能上线：积木式编辑器体验',
      content: '积木式编辑器支持10种模块，让帖子创作更加灵活',
      category_id: 1,
      user_id: 1,
      views: 258,
      likes: 32,
      is_sticky: 1,
      is_featured: 1,
      blocks: JSON.stringify([
        { type: 'title', content: '🎉 重大更新：积木式编辑器上线', level: 2 },
        { type: 'text', content: '大家好！经过一段时间的开发，我们全新的积木式编辑器终于上线了！现在发帖不再局限于纯文本，你可以像搭积木一样组合各种内容模块，让帖子更加丰富多彩。' },
        { type: 'title', content: '✨ 支持 10 种模块类型', level: 3 },
        { type: 'text', content: '从文字、图片到视频、投票，从代码块到图片对比，我们几乎覆盖了所有常见的内容展示需求。下面我来逐一演示：' },
        { type: 'text', content: '📝 文字模块 — 用于书写正文，支持长文本\n🖼️ 图片模块 — 上传或URL引用，可调整缩放\n🎬 视频模块 — 支持B站、YouTube等主流平台\n📊 投票模块 — 发起社区投票调查\n📎 文件模块 — 提供附件下载\n🔲 代码块 — 代码语法高亮展示\n📋 表格模块 — 结构化数据展示\n🔄 图片对比 — 左右对照展示\n➖ 分割线 — 内容分段\n🔤 标题模块 — 二级/三级标题' },
        { type: 'divider' },
        { type: 'title', content: '🎯 如何使用？', level: 3 },
        { type: 'text', content: '点击编辑器左侧的模块按钮即可添加模块，所有模块支持拖拽排序。写好之后可以预览效果，满意再发布。' },
        { type: 'vote', question: '你觉得积木式编辑器怎么样？', options: ['非常好用，功能强大', '还不错，但还可以改进', '一般般，够用', '不太习惯，还是喜欢纯文本'] },
        { type: 'divider' },
        { type: 'text', content: '快去试试新编辑器吧！有任何建议欢迎在评论区留言 🎈' }
      ])
    },
    {
      title: '💻 2026年前端开发路线图',
      content: '一份全面的前端学习路线指南',
      category_id: 2,
      user_id: 1,
      views: 1896,
      likes: 128,
      is_sticky: 0,
      is_featured: 1,
      blocks: JSON.stringify([
        { type: 'title', content: '2026年前端开发完整学习路线', level: 2 },
        { type: 'text', content: '前端技术日新月异，很多刚入行的同学不知道从何学起。本文为你梳理一份2026年前端学习的完整路线图，从入门到进阶，一步一个脚印。' },
        { type: 'title', content: '📚 第一阶段：基础核心', level: 3 },
        { type: 'table', headers: ['技术', '学习内容', '建议时间'], rows: [['HTML5', '语义化标签、表单、Canvas、SVG', '2-3周'], ['CSS3', 'Flexbox、Grid、动画、响应式', '3-4周'], ['JavaScript ES2020+', '基础语法、DOM操作、异步编程、模块化', '6-8周']] },
        { type: 'title', content: '🛠️ 第二阶段：框架与工具', level: 3 },
        { type: 'text', content: '选择一个主流框架深入学习，推荐 React（生态最丰富）或 Vue（上手最简单）。同时掌握构建工具和开发工具的使用。' },
        { type: 'code', content: '// React 函数组件示例\nfunction Welcome({ name }) {\n  const [count, setCount] = useState(0);\n\n  return (\n    <div className="welcome">\n      <h1>你好，{name}！</h1>\n      <p>你点击了 {count} 次</p>\n      <button onClick={() => setCount(c => c + 1)}>\n        点我\n      </button>\n    </div>\n  );\n}' },
        { type: 'title', content: '🚀 第三阶段：工程化与进阶', level: 3 },
        { type: 'text', content: '学习 TypeScript、Next.js/Nuxt.js 框架、状态管理、测试、CI/CD 等工程化内容，逐步成长为高级前端工程师。' },
        { type: 'divider' },
        { type: 'text', content: '💡 学习资源推荐：\n• MDN Web Docs — 最权威的文档\n• JavaScript.info — 从零到精通的JS教程\n• React官方文档 — 交互式学习体验\n• GitHub Trending — 关注优质开源项目' }
      ])
    },
    {
      title: '🎨 我的个人博客 UI 设计稿对比',
      content: '展示博客设计迭代过程中的UI对比',
      category_id: 3,
      user_id: 1,
      views: 892,
      likes: 67,
      is_sticky: 0,
      is_featured: 1,
      blocks: JSON.stringify([
        { type: 'title', content: '我的个人博客 UI 改版历程', level: 2 },
        { type: 'text', content: '最近对我的个人博客进行了全面的 UI 重新设计，从 V1 到 V3 经历了三次大迭代。来看看前后对比效果吧！' },
        { type: 'title', content: '📱 V1 → V3 首页对比', level: 3 },
        { type: 'compare', leftImage: 'https://picsum.photos/seed/design1/600/400', leftCaption: 'V1：传统布局，信息拥挤', rightImage: 'https://picsum.photos/seed/design2/600/400', rightCaption: 'V3：大留白卡片式设计' },
        { type: 'text', content: '左侧是旧版设计，右侧是新版设计。可以明显看到新版在间距、字体层级、视觉层次上都有大幅提升。' },
        { type: 'title', content: '🎯 设计系统规范', level: 3 },
        { type: 'table', headers: ['维度', 'V1 旧版', 'V3 新版'], rows: [['主色调', '#1890ff（高饱和度蓝）', '#667eea（低饱和度紫蓝渐变）'], ['圆角', '4px（偏硬）', '12px（柔和）'], ['间距', '16px 基础间距', '24px 大间距'], ['字体', '系统默认', 'Inter + Noto Sans SC'], ['阴影', '轻微阴影', '多层次柔和阴影']] },
        { type: 'divider' },
        { type: 'title', content: '🖼️ 夜间模式效果', level: 3 },
        { type: 'image', imageUrl: 'https://picsum.photos/seed/darkmode/800/450', caption: '夜间模式：深邃的暗色背景搭配柔光文字', imageScale: 90 },
        { type: 'text', content: '你对哪个版本的设计更感兴趣？欢迎在评论区讨论你的设计心得！' }
      ])
    },
    {
      title: '🎬 推荐几个超棒的开发相关视频',
      content: '整理了最近在看的优质技术视频合集',
      category_id: 4,
      user_id: 1,
      views: 445,
      likes: 34,
      is_sticky: 0,
      is_featured: 0,
      blocks: JSON.stringify([
        { type: 'title', content: '近期必看的技术视频推荐', level: 2 },
        { type: 'text', content: '整理了最近我看过的几个高质量技术相关视频，涵盖前端、系统设计和职业发展，分享给大家！' },
        { type: 'title', content: '🎥 推荐一：系统设计入门', level: 3 },
        { type: 'text', content: '非常经典的系统设计入门讲解，从零开始构建一个高并发系统，涵盖负载均衡、缓存、数据库分片等核心概念。' },
        { type: 'video', videoUrl: 'https://www.youtube.com/watch?v=Y-Gl4HE0U38' },
        { type: 'title', content: '🎥 推荐二：B站优质教程', level: 3 },
        { type: 'text', content: 'B站上也有很多优质的技术教程，比如这个前端性能优化的实战视频：' },
        { type: 'video', videoUrl: 'https://www.bilibili.com/video/BV1GJ411x7hQ' },
        { type: 'divider' },
        { type: 'text', content: '大家还有什么优质视频推荐？欢迎在评论区分享！一起学习进步 💪' }
      ])
    },
    {
      title: '📊 社区季度数据报告 2026 Q2',
      content: '社区第二季度运营数据汇总与分析',
      category_id: 5,
      user_id: 1,
      views: 623,
      likes: 45,
      is_sticky: 0,
      is_featured: 0,
      blocks: JSON.stringify([
        { type: 'title', content: '2026年Q2 社区运营数据报告', level: 2 },
        { type: 'text', content: '各位社区成员，以下是2026年第二季度的社区运营数据汇总。感谢大家的积极参与！' },
        { type: 'title', content: '📈 核心指标', level: 3 },
        { type: 'table', headers: ['指标', 'Q1数据', 'Q2数据', '增长率'], rows: [['注册用户', '1,280', '2,460', '+92%'], ['帖子总数', '3,450', '7,820', '+127%'], ['评论数', '12,600', '28,300', '+125%'], ['日均活跃用户', '320', '580', '+81%'], ['页面浏览量', '89,000', '215,000', '+142%']] },
        { type: 'title', content: '🏆 热门板块 Top 3', level: 3 },
        { type: 'text', content: '1. 技术讨论 — 占总帖子量的 38%\n2. 项目分享 — 占总帖子量的 24%\n3. 闲聊吹水 — 占总帖子量的 18%' },
        { type: 'divider' },
        { type: 'title', content: '🎯 Q3 目标展望', level: 3 },
        { type: 'text', content: '• 注册用户突破 5000\n• 推出积分商城系统\n• 上线社区问答功能\n• 优化移动端体验\n\n期待Q3和大家一起继续建设我们的社区！' },
        { type: 'vote', question: '你最期待Q3的哪个功能？', options: ['积分商城', '问答系统', '移动端优化', '直播功能'] }
      ])
    },
    {
      title: '🔧 几个实用的小工具推荐',
      content: '分享日常开发中常用的效率工具',
      category_id: 6,
      user_id: 2,
      views: 756,
      likes: 89,
      is_sticky: 0,
      is_featured: 0,
      blocks: JSON.stringify([
        { type: 'title', content: '我的开发效率工具箱分享', level: 2 },
        { type: 'text', content: '工欲善其事，必先利其器。分享几个我日常开发中离不开的小工具，免费又好用！' },
        { type: 'title', content: '🔨 工具列表', level: 3 },
        { type: 'table', headers: ['工具', '用途', '平台'], rows: [['VS Code', '代码编辑器，插件生态丰富', 'Win/Mac/Linux'], ['Rider', '可能是宇宙最强IDE', '全平台'], ['DevToys', '开发工具全家桶（JSON格式化、正则测试等）', 'Windows'], ['uTools', '效率启动器，快速搜索/计算/颜色转换', 'Win/Mac'], ['Snipaste', '截图贴图工具，开发必备', 'Win/Mac']] },
        { type: 'title', content: '📦 推荐配置文件', level: 3 },
        { type: 'code', content: '// VS Code settings.json 推荐配置\n{\n  "editor.fontSize": 14,\n  "editor.fontFamily": "JetBrains Mono, Consolas, monospace",\n  "editor.lineHeight": 1.8,\n  "editor.minimap.enabled": false,\n  "editor.formatOnSave": true,\n  "terminal.integrated.fontSize": 13,\n  "workbench.colorTheme": "One Dark Pro"\n}' },
        { type: 'divider' },
        { type: 'text', content: '你还有什么好用的工具推荐？留言分享给大家吧！' }
      ])
    }
  ];

  for (const p of posts) {
    const now = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
    const [result] = await pool.query(
      'INSERT INTO posts (title, content, blocks, cover_image, user_id, category_id, views, likes, is_sticky, is_featured, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [p.title, p.content, p.blocks, p.cover_image || null, p.user_id, p.category_id, p.views, p.likes, p.is_sticky, p.is_featured, now, now]
    );
    console.log(`  ✅ 帖子 #${result.insertId}: ${p.title}`);
  }

  console.log('\n🎉 全部帖子插入完成！');

  // 验证
  const [verify] = await pool.query('SELECT id, title, blocks IS NOT NULL as has_blocks FROM posts');
  console.log('\n📋 当前帖子列表：');
  verify.forEach(v => console.log(`  #${v.id} has_blocks=${v.has_blocks} — ${v.title}`));

  await pool.end();
})();
