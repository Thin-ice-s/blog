const fs = require('fs');
const path = require('path');
const multer = require('multer');

function createAdminAuth(helpers = {}) {
  if (typeof helpers.isAdmin === 'function') {
    return helpers.isAdmin;
  }

  return (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
      return next();
    }
    return res.status(403).render('error', { message: '没有权限' });
  };
}

function createUploadStorage(subdir, filenameBuilder) {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, '..', '..', 'public', 'uploads', subdir);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: filenameBuilder
  });
}

module.exports = {
  createAdminAuth,
  createUploadStorage
};
