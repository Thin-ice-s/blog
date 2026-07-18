// 帖子公共上下文：评论树、登录守卫和帖子访问上下文统一从这里导出
const { buildCommentTree } = require('../../utils/comments');
const { COMMENT_SELECT_SQL, fetchCommentRows } = require('./shared-comment');
const { createPostLoginGuard, createPostContext } = require('./shared-context');

module.exports = {
  buildCommentTree,
  COMMENT_SELECT_SQL,
  fetchCommentRows,
  createPostLoginGuard,
  createPostContext
};
