// 表情包模块
const emojiData = require('./emoji-data');

module.exports.init = function (app, pool, helpers) {
  // 提供表情数据 API
  app.get('/api/emojis', (req, res) => {
    res.json({ success: true, emojis: emojiData });
  });

  // 提供静态 JS（拷贝到 public/js/ 下避免路径冲突）
  // 静态文件由 app.use(express.static('public')) 自动加载
  // 脚本通过 helpers.addScript('/js/emoji-picker.js') 注入

  // 注入表情选择器脚本到所有页面
  helpers.addScript('/js/emoji-picker.js');

  // 渲染表情选择器的辅助函数
  helpers.renderEmojiPicker = (inputSelector) => {
    return `<span class="emoji-trigger" data-target="${inputSelector.replace(/"/g,'&quot;')}" style="cursor:pointer;font-size:20px;line-height:1;" title="插入表情">😊</span>`;
  };

  console.log('😊 表情包模块已加载');
};
