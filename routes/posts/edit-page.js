const { loadPostRecord, parsePostBlocks } = require('./detail-queries');
const { createPostLoginGuard, createPostContext } = require('./shared');
const { canEditPostDetail } = require('./detail-data-edit-window');

function buildEditPostData(post) {
  return {
    id: post.id,
    title: post.title || '',
    categoryId: post.category_id ? String(post.category_id) : '',
    coverImage: post.cover_image || '',
    blocks: parsePostBlocks(post.blocks),
    content: post.content || '',
    accessType: String(post.access_type || 'public'),
    vipLevelRequired: Number(post.vip_level_required || 0),
    purchasePrice: Number(post.purchase_price || 0),
    status: post.status,
    reviewStatus: post.review_status
  };
}

function registerPostEditPageRoute(app, pool, helpers = {}) {
  const isLogin = createPostLoginGuard(helpers);
  const {
    loadSettings,
    loadCategoryAccessGrantSet,
    buildCategoryAccessMeta
  } = createPostContext(helpers);

  app.get('/post/:id(\\d+)/edit', isLogin, async (req, res) => {
    try {
      const post = await loadPostRecord(pool, req.params.id);
      if (!post) {
        return res.status(404).render('404');
      }

      const viewer = req.session.user || null;
      const isAdminUser = Boolean(viewer && viewer.role === 'admin');
      const isOwner = Boolean(viewer && Number(viewer.id) === Number(post.user_id));
      const accessState = { viewer, isAdminUser, isOwner, postRecord: post };
      const settings = loadSettings();

      if (!canEditPostDetail(accessState, settings)) {
        return res.status(403).render('error', { message: '当前帖子不在可编辑窗口内' });
      }

      const [categories] = await pool.query('SELECT * FROM categories ORDER BY sort_order ASC');
      const paidAccessSet = await loadCategoryAccessGrantSet(
        pool,
        viewer ? viewer.id : null,
        (categories || []).map(category => category.id)
      );
      const categoriesWithAccess = (categories || []).map(category => ({
        ...category,
        ...buildCategoryAccessMeta(category, viewer, paidAccessSet.has(Number(category.id)))
      }));

      return res.render('create-post', {
        title: '编辑帖子',
        categories: categoriesWithAccess,
        editPost: buildEditPostData(post)
      });
    } catch (err) {
      console.error('[POST EDIT] 加载编辑页失败:', err.message);
      return res.status(500).render('error', { message: '帖子编辑页加载失败' });
    }
  });
}

module.exports = registerPostEditPageRoute;
