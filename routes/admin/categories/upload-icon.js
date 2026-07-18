const multer = require('multer');
const path = require('path');
const { createAdminAuth, createUploadStorage } = require('../shared');

function registerAdminCategoryIconUploadRoute(app, pool, helpers = {}) {
  const isAdmin = createAdminAuth(helpers);
  const categoryIconUpload = multer({
    storage: createUploadStorage('categories', (req, file, cb) => {
      const ext = path.extname(file.originalname || '');
      cb(null, `category_${Date.now()}${ext}`);
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (file.mimetype && file.mimetype.startsWith('image/')) return cb(null, true);
      return cb(new Error('仅支持图片文件'));
    }
  });

  app.post('/api/admin/categories/upload-icon', isAdmin, categoryIconUpload.single('icon'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: '请先选择图标文件' });
      }
      const iconUrl = `/uploads/categories/${req.file.filename}`;
      res.json({ success: true, iconUrl, url: iconUrl });
    } catch (err) {
      res.status(500).json({ success: false, message: '上传分类图标失败' });
    }
  });
}

module.exports = registerAdminCategoryIconUploadRoute;
