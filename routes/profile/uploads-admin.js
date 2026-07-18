const path = require('path');
const multer = require('multer');
const { createProfileContext, createUploadStorage } = require('./shared');

function registerProfileAdminUploadRoutes(app, pool, helpers = {}) {
  const { isAdmin, loadSettings, saveSettings } = createProfileContext(helpers);

  const logoUpload = multer({
    storage: createUploadStorage('logos', (req, file, cb) => {
      const ext = path.extname(file.originalname || '');
      cb(null, `logo_${Date.now()}${ext}`);
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (file.mimetype.startsWith('image/')) return cb(null, true);
      return cb(new Error('仅支持图片文件'));
    }
  });

  app.post('/api/admin/upload/logo', isAdmin, logoUpload.single('logo'), async (req, res) => {
    try {
      if (!req.file) {
        return res.json({ success: false, message: '没有上传 Logo 文件' });
      }

      const logoUrl = `/uploads/logos/${req.file.filename}`;
      const settings = loadSettings();
      settings.site = settings.site || {};
      settings.site.logo = logoUrl;
      saveSettings(settings);

      res.json({ success: true, message: 'Logo 上传成功', logoUrl });
    } catch (err) {
      console.error('Logo 上传失败:', err.message);
      res.status(500).json({ success: false, message: 'Logo 上传失败: ' + err.message });
    }
  });
}

module.exports = registerProfileAdminUploadRoutes;
