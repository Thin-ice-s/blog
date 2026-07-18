const fs = require('fs');
const path = require('path');
const multer = require('multer');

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
  createUploadStorage
};
