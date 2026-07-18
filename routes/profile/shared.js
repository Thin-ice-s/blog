// 个人中心公共上下文：上传、鉴权、手机号和设置 helper 在这里统一收口
const { createUploadStorage } = require('./shared-upload');
const { buildProfileAuthGuards } = require('./shared-auth');
const { buildProfilePhoneHelpers } = require('./shared-phone');
const { buildProfileSettingsHelpers } = require('./shared-settings');

function createProfileContext(helpers = {}) {
  return Object.assign(
    {},
    buildProfileAuthGuards(helpers),
    buildProfilePhoneHelpers(helpers),
    buildProfileSettingsHelpers(helpers)
  );
}

module.exports = {
  createUploadStorage,
  createProfileContext
};
