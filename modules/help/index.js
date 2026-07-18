// 帮助中心模块 - 面向网站用户的帮助文档，管理员可维护文章

const TABLE_NAME = 'help_articles';

const DEFAULT_ARTICLES = [
  {
    title: '新手如何开始',
    sort_order: 1,
    content: `
      <h3>第一步：注册账号</h3>
      <p>使用邮箱验证码注册账号。如果用户名或邮箱已被占用，系统会明确提示冲突项。</p>
      <h3>第二步：完善资料</h3>
      <p>登录后可以进入个人中心补充昵称、头像、简介、所在地和手机号，方便其他用户识别你。</p>
      <h3>第三步：浏览内容</h3>
      <p>首页、分类、热榜、搜索和帮助中心都可以直接访问。部分内容可能会因等级、VIP 或付费权限受到限制。</p>
    `
  },
  {
    title: '账号恢复与安全',
    sort_order: 2,
    content: `
      <h3>忘记密码怎么办</h3>
      <p>可以使用账号恢复中心找回普通账号。管理员账号是锁定的，不允许通过找回密码修改。</p>
      <h3>邮箱与验证码</h3>
      <p>注册、换邮箱和找回密码都依赖邮箱验证码。若收不到邮件，请检查垃圾箱或联系管理员确认邮件设置。</p>
      <h3>安全建议</h3>
      <p>请使用常用且安全的邮箱，并定期更新密码。不要把验证码透露给其他人。</p>
    `
  },
  {
    title: '经验值、积分和等级',
    sort_order: 3,
    content: `
      <h3>经验值 exp</h3>
      <p><code>exp</code> 只用于等级成长。默认等级公式为 <code>floor(exp / 100) + 1</code>。</p>
      <p>发帖、评论、每日登录、帖子被点赞等行为都会获得经验值，具体数值和每日上限由后台配置。</p>
      <h3>积分余额 balance_points</h3>
      <p><code>balance_points</code> 是充值积分，只用于充值、购买付费帖子、付费分类授权等消费场景，不参与等级计算。</p>
      <p>后台可配置 1 元兑换多少积分，充值页面会同步显示当前兑换比例。</p>
    `
  },
  {
    title: 'VIP、付费板块和付费帖子',
    sort_order: 4,
    content: `
      <h3>VIP 会员</h3>
      <p>VIP 是有期限的，到期后会自动失效，并收到会员过期通知。</p>
      <h3>付费板块</h3>
      <p>部分分类需要单独授权才能访问。管理员可以在后台授予或撤销用户的分类访问权限。</p>
      <h3>付费帖子</h3>
      <p>付费帖子购买后可以永久查看。购买记录会保留，管理员可以查看哪些用户购买了该帖子。</p>
    `
  },
  {
    title: '发帖、评论与内容审核',
    sort_order: 5,
    content: `
      <h3>可以发布什么内容</h3>
      <p>支持图片、视频、文件、投票、代码、表格等多种内容模块。</p>
      <h3>审核规则</h3>
      <p>帖子会经过内容审核和违禁词检测。审核通过后才会公开，未通过时会显示原因。</p>
      <h3>互动功能</h3>
      <p>评论、点赞、收藏、关注、私信和打赏都会产生通知，部分行为还可获得经验值。</p>
    `
  },
  {
    title: '原币系统说明',
    sort_order: 7,
    content: `
      <h3>什么是原币？</h3>
      <p>原币（Original Coins）是本站货币体系中的特殊货币，用于用户之间和用户与站长之间进行资源交换。</p>
      <h3>原币的用途</h3>
      <ul>
        <li>与站长兑换现金或实物</li>
        <li>与其他用户交换资源、服务或商品</li>
        <li>特定场景下的付费服务</li>
      </ul>
      <h3>如何获得原币？</h3>
      <p>原币主要通过以下方式获得：</p>
      <ul>
        <li>站长直接发放</li>
        <li>参与站内活动奖励</li>
        <li>与其他用户交易</li>
      </ul>
      <h3>站长兑换</h3>
      <p>如需使用原币与站长换取资源（如换钱、换物等），或了解更多详情，请直接联系站长进行咨询。</p>
    `
  },
  {
    title: '常见问题',
    sort_order: 6,
    content: `
      <h3>为什么看不到帖子？</h3>
      <p>可能是该帖子被隐藏、未通过审核、属于受限分类，或者你还没有对应的 VIP / 付费权限。</p>
      <h3>为什么充值后积分没变化？</h3>
      <p>请确认你看的是充值积分 <code>balance_points</code>，不是经验值 <code>exp</code>。</p>
      <h3>为什么注册失败？</h3>
      <p>通常是用户名、邮箱、密码格式、验证码或账号冲突问题。系统会尽量返回明确原因。</p>
    `
  }
];

module.exports.init = function initHelpModule(app, pool, helpers) {
  const { isAdmin } = helpers;

  initTable().catch(err => {
    console.error('帮助中心初始化失败:', err.message);
  });

  app.get('/help', async (req, res) => {
    try {
      const [articles] = await pool.query(
        'SELECT * FROM ?? ORDER BY sort_order ASC, created_at ASC',
        [TABLE_NAME]
      );
      res.render('help', { title: '帮助中心', articles });
    } catch (err) {
      console.error('获取帮助文章出错:', err.message);
      res.status(500).render('error', { message: '获取帮助数据失败' });
    }
  });

  app.get('/api/help/:id', async (req, res) => {
    try {
      const [rows] = await pool.query('SELECT * FROM ?? WHERE id = ?', [TABLE_NAME, req.params.id]);
      if (rows.length === 0) return res.status(404).json({ success: false, message: '文章不存在' });
      res.json({ success: true, article: rows[0] });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.get('/admin/help', isAdmin, async (req, res) => {
    try {
      const [articles] = await pool.query('SELECT * FROM ?? ORDER BY sort_order ASC, created_at ASC', [TABLE_NAME]);
      res.render('admin-help', { title: '帮助管理', articles });
    } catch (err) {
      res.status(500).render('error', { message: '获取数据失败' });
    }
  });

  app.get('/admin/help/edit', isAdmin, async (req, res) => {
    let article = { id: 0, title: '', content: '', sort_order: 0 };
    if (req.query.id) {
      try {
        const [rows] = await pool.query('SELECT * FROM ?? WHERE id = ?', [TABLE_NAME, req.query.id]);
        if (rows.length > 0) article = rows[0];
      } catch (err) {
        // ignore
      }
    }
    res.render('admin-help-edit', {
      title: article.id ? '编辑帮助文章' : '新增帮助文章',
      article
    });
  });

  app.post('/api/admin/help', isAdmin, async (req, res) => {
    const { id, title, content, sort_order } = req.body;
    if (!title || !title.trim()) return res.json({ success: false, message: '标题不能为空' });

    try {
      if (id) {
        await pool.query(
          'UPDATE ?? SET title = ?, content = ?, sort_order = ? WHERE id = ?',
          [TABLE_NAME, title.trim(), content || '', parseInt(sort_order) || 0, id]
        );
      } else {
        await pool.query(
          'INSERT INTO ?? (title, content, sort_order) VALUES (?, ?, ?)',
          [TABLE_NAME, title.trim(), content || '', parseInt(sort_order) || 0]
        );
      }
      res.json({ success: true, message: '保存成功' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.post('/api/admin/help/delete/:id', isAdmin, async (req, res) => {
    try {
      await pool.query('DELETE FROM ?? WHERE id = ?', [TABLE_NAME, req.params.id]);
      res.json({ success: true, message: '删除成功' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  async function initTable() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ?? (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content LONGTEXT,
        sort_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `, [TABLE_NAME]);
    await seedDefaultArticles();
    console.log('帮助中心表已就绪');
  }

  async function seedDefaultArticles() {
    for (const article of DEFAULT_ARTICLES) {
      const [rows] = await pool.query('SELECT id FROM ?? WHERE title = ? LIMIT 1', [TABLE_NAME, article.title]);
      if (rows.length > 0) {
        await pool.query(
          'UPDATE ?? SET content = ?, sort_order = ? WHERE id = ?',
          [TABLE_NAME, article.content.trim(), article.sort_order, rows[0].id]
        );
      } else {
        await pool.query(
          'INSERT INTO ?? (title, content, sort_order) VALUES (?, ?, ?)',
          [TABLE_NAME, article.title, article.content.trim(), article.sort_order]
        );
      }
    }
  }
};
