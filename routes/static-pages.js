// 静态页面和跳转入口：把纯展示页从 app.js 中拆出来
function registerStaticPages(app) {
  // 这里不做业务处理，只负责页面渲染和少量跳转
  app.get('/posts', (req, res) => {
    const params = new URLSearchParams(req.query);
    params.delete('category');
    const query = params.toString();
    res.redirect('/categories?category=all' + (query ? '&' + query : ''));
  });

  app.get('/about', (req, res) => {
    res.render('about', { title: '关于我们' });
  });

  app.get('/tos', (req, res) => {
    res.render('tos', { title: '用户协议与隐私政策' });
  });

  app.get('/login', (req, res) => {
    res.render('login', { title: '登录' });
  });

  app.get('/register', (req, res) => {
    res.render('register', { title: '注册' });
  });

  app.get('/forgot-password', (req, res) => {
    res.render('forgot-password', { title: '忘记密码' });
  });

  app.get('/account-recovery', (req, res) => {
    res.render('account-recovery', { title: '账号恢复中心' });
  });

  app.get('/post/preview', (req, res) => {
    res.render('preview', { title: '帖子预览' });
  });

  app.get('/logout', (req, res) => {
    req.session.destroy(() => {
      res.redirect('/');
    });
  });
}

module.exports = registerStaticPages;
