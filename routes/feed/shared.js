// feed 公共上下文：把分类、访问控制和广告位相关 helper 统一收口
const { createFeedContext } = require('./context');
const {
  getDefaultCategory,
  getAdPlacements,
  loadCategoryAccessDetails
} = require('./category-access');

module.exports = {
  createFeedContext,
  getDefaultCategory,
  getAdPlacements,
  loadCategoryAccessDetails
};
