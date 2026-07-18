# 论坛项目说明文档

> 本文档是当前仓库的单一事实来源。新增、删除、重命名文件，或引入新的页面、API、数据库表、模块和目录结构后，都要先同步这里，再继续改代码。

## 0. 开发守则

本项目采用“先规划、再拆分、后落地、持续同步文档”的方式，所有工作都要遵守下面的规则：

1. `app.js` 只保留应用启动、全局 middleware、session、静态资源、视图基础配置、数据库初始化、模块装载和少量跨模块 helper。
2. 新功能优先拆成独立的 `routes/*` 或 `modules/*`，不要把业务逻辑继续堆进入口文件。
3. 路由层只负责请求分发和响应编排，真正的业务处理和数据处理继续下沉到更细的 helper、service 或模块文件。
4. 新增、删除、重命名文件，或引入新的页面/API/表字段/模块/目录结构后，必须同步更新 `PROJECT.md`。
5. 新增或重构代码时，保留必要且可读的中文注释，尤其是入口文件、数据库初始化、权限校验、审核流程、支付流程、缓存逻辑、模块加载和 hook 相关位置。
6. 项目内所有源码、模板、样式、脚本和文档统一使用 UTF-8 编码，禁止 BOM。
7. 只要发现乱码、异常字符、问号替代或明显编码损坏，必须先停下修复，再继续写入。
8. 中文文案、页面标题、提示语、注释和错误信息必须保持可读、完整、统一。
9. 最终交付物中如果仍有乱码或编码损坏，一律视为交付失败。
10. 每次工作完成后，都要在这里补一条变更记录，说明修改内容、影响文件、验证方式和是否留有后续问题。
11. 如果一次修改会让 `app.js` 继续膨胀、让目录职责变模糊，或者让文档滞后，必须先暂停并重新拆分。

## 1. 项目概览

这是一个基于 `Node.js + Express + MySQL + EJS` 的中文论坛项目，项目名为 `nodejs-forum`。当前仓库支持注册登录、帖子发布与浏览、评论与楼中楼回复、点赞收藏、私信与通知、关注关系、积分与 VIP、分类权限、举报审核、帮助中心、好友系统、打赏、公告和后台管理。

## 2. 技术栈

| 分类 | 技术 | 说明 |
|---|---|---|
| 运行时 | Node.js | ES2020+ |
| 框架 | Express | `^4.18.2` |
| 模板引擎 | EJS | `^3.1.8` |
| 数据库 | MySQL (mysql2) | `^3.2.0`，使用连接池 |
| Session | express-session + express-mysql-session | `^1.17.3` / `^3.0.3` |
| 文件上传 | multer | `^2.2.0` |
| 邮件 | nodemailer | `^9.0.1` |
| 支付 | alipay-sdk | `^4.14.0` |
| 密码哈希 | bcryptjs | `^3.0.3` |
| 环境变量 | dotenv | `^16.6.1` |
| 前端自动化 | playwright | `^1.61.1` |
| 图片处理 | sharp | `^0.34.3` |
| 开发工具 | nodemon | `^2.0.22` |

补充说明：

- 没有使用 ORM，SQL 以手写参数化查询为主。
- 核心入口仍是 `app.js`，但大部分业务已经拆分到 `routes/*`、`utils/*` 和 `modules/*`。
- `modules/loader.js` 会自动扫描 `modules/` 下的子模块并加载各自的 `index.js`。

## 3. 运行脚本

| 命令 | 说明 |
|---|---|
| `npm start` | 直接启动 `app.js` |
| `npm run dev` | 以 `nodemon` 方式启动 `app.js` |
| `npm run setup:db` | 执行 `scripts/setup-database.js` |

## 4. 当前结构

下面按目录列出当前仓库中的文件，并为每个文件补充一句用途说明。`node_modules/` 与 `.git/` 已按约定排除，因为它们属于外部依赖与版本控制元数据，不是项目源码。

### 根目录
- `__post_g2u.ejs`：Temporary EJS repair copy from encoding cleanup.
- `__post_g2u2.ejs`：Temporary EJS repair copy from encoding cleanup.
- `__post_u2g.ejs`：Temporary EJS repair copy from encoding cleanup.
- `__wallet_g2u.ejs`：Temporary EJS repair copy from encoding cleanup.
- `__wallet_g2u2.ejs`：Temporary EJS repair copy from encoding cleanup.
- `__wallet_u2g.ejs`：Temporary EJS repair copy from encoding cleanup.
- `_bt_base-lib.js`：Compiled/bundled front-end artifact used for debugging.
- `_bt_main.js`：Compiled/bundled front-end artifact used for debugging.
- `.env`：Local runtime environment variables; may contain secrets and machine-specific values.
- `.env.example`：Environment variable template for DB, session, and admin defaults.
- `.nodemonignore`：nodemon ignore list for generated/runtime files.
- `admin_test.cookies`：Saved browser cookie artifact for local testing.
- `admin.cookies`：Saved browser cookie artifact for local testing.
- `analyze_balance.js`：Ad-hoc script for inspecting balance/points data.
- `app-run.err.log`：Runtime log/output artifact.
- `app-run.log`：Runtime log/output artifact.
- `app.js`：Express entry point: boot app, session, static files, DB init, module loader, route mount, and global error handling.
- `cookie.txt`：Saved browser cookie artifact for local testing.
- `cookies.txt`：Saved browser cookie artifact for local testing.
- `fix_app_quotes.js`：One-off script for repairing quote/encoding issues in app.js.
- `fix_message_route.js`：One-off script for patching the message route in app.js.
- `fix_post_edit_route.js`：One-off script for patching the post edit route in app.js.
- `fix_test_email.js`：One-off script for patching the admin test-email route in app.js.
- `normal.cookies`：Saved browser cookie artifact for local testing.
- `package-lock.json`：Locked dependency tree for reproducible installs.
- `package.json`：npm manifest: scripts and dependency list.
- `paid.cookies`：Saved browser cookie artifact for local testing.
- `reasonix.toml`：Local tooling metadata / permission notes.
- `server.err`：Runtime log/output artifact.
- `server.err.log`：Runtime log/output artifact.
- `server.out`：Runtime log/output artifact.
- `vip.cookies`：Saved browser cookie artifact for local testing.
- `启动脚本.cmd`：Misc file (启动脚本).
- `安装 dotenv 包.cmd`：Misc file (安装 dotenv 包).
- `安装依赖express-session.cmd`：Misc file (安装依赖express session).
- `安装依赖脚本 - 副本.cmd`：Misc file (安装依赖脚本 副本).
- `执行测试种子数据.cmd`：Misc file (执行测试种子数据).
- `查看appjs的错误.cmd`：Misc file (查看appjs的错误).
- `检查 MySQL 服务.cmd`：Misc file (检查 MySQL 服务).
- `验证安装.cmd`：Misc file (验证安装).

### .reasonix/
- `.reasonix/desktop-topic-title-sources.json`：Codex desktop topic metadata cache.
- `.reasonix/desktop-topic-titles.json`：Codex desktop topic metadata cache.

### config/
- `config/database.js`：Database config load/save/normalize helpers.
- `config/database.json`：Runtime database config cache written by the setup page.
- `config/db.js`：mysql2 pool creation and database existence helpers.
- `config/settings.json`：Runtime site settings cache for mail, ads, commerce, and other options.

### db/
- `db/init.js`：Database init / migration / seed logic: tables, columns, indexes, triggers, and default data.

### scripts/
- `scripts/seed-posts.js`：Seed sample posts.
- `scripts/seed-test-posts.js`：Seed test posts.
- `scripts/setup-database.js`：Database setup bootstrap script.

### utils/
- `utils/access-control.js`：Login/admin/permission helpers plus cache invalidation.
- `utils/account-state.js`：Account restriction, cleanup, and expiry helpers.
- `utils/ai-moderation.js`：AI moderation helpers + provider model list fetch.
- `utils/app-core.js`：Shared app helpers: hash, phone, verification code, mail, and level calc.
- `utils/category-access.js`：Category access and grant helpers.
- `utils/comments.js`：Comment helper functions.
- `utils/commerce-core.js`：Payment/VIP/recharge normalization and SDK helpers.
- `utils/commerce-ops.js`：Database operations for recharge, VIP, and purchase flows.
- `utils/exp.js`：Exp reward and daily limit helpers.
- `utils/feed-core.js`：Feed query, cache, and access-scope helpers.
- `utils/image-watermark.js`：Image watermark helpers.
- `utils/media.js`：Upload and media helpers.
- `utils/moderation.js`：Forbidden-word detection and moderation helpers.
- `utils/notifications.js`：Notification helpers.
- `utils/post-access.js`：Post access context helpers for APIs.
- `utils/post-core.js`：Post content, access, and cover helpers.
- `utils/site-settings.js`：Site settings, ad placement, and persistence helpers.

### routes/ 顶层聚合
- `routes/admin.js`：Admin route aggregator: content hub mounted from routes/admin/content.js.
- `routes/auth.js`：Auth route aggregator: login, register, verification code, recovery, and auth API.
- `routes/commerce.js`：Commerce route aggregator: recharge, VIP, purchase, and redeem flows.
- `routes/feed.js`：Feed route aggregator: home, search, api, category, and hot routes.
- `routes/posts.js`：Post route aggregator: detail, create, update, comments, and reactions.
- `routes/profile.js`：Profile route aggregator: pages and upload handlers.
- `routes/setup.js`：Database setup routes and API.
- `routes/social.js`：Social route aggregator: favorites, notifications, messages, and follow flows.
- `routes/static-pages.js`：Static page routes plus logout redirect.

### routes/auth/
- `routes/auth/api.js`：auth API route/helper (api).
- `routes/auth/login-authenticate.js`：auth helper (login authenticate).
- `routes/auth/login-session.js`：auth helper (login session).
- `routes/auth/login.js`：auth helper (login).
- `routes/auth/recovery-question.js`：auth helper (recovery question).
- `routes/auth/recovery-reset-execute.js`：auth execution step (recovery reset execute).
- `routes/auth/recovery-reset-load.js`：auth load helper (recovery reset load).
- `routes/auth/recovery-reset-request.js`：auth request helper (recovery reset request).
- `routes/auth/recovery-reset-write.js`：auth helper (recovery reset write).
- `routes/auth/recovery-reset.js`：auth helper (recovery reset).
- `routes/auth/recovery-shared.js`：auth shared helper (recovery shared).
- `routes/auth/recovery.js`：auth helper (recovery).
- `routes/auth/register-check.js`：auth helper (register check).
- `routes/auth/register-execute.js`：auth execution step (register execute).
- `routes/auth/register-insert.js`：auth insert logic (register insert).
- `routes/auth/register-request.js`：auth request helper (register request).
- `routes/auth/register.js`：auth helper (register).
- `routes/auth/verification-code.js`：auth helper (verification code send/verify).
- `routes/auth/shared.js`：auth shared helper/context.

### routes/profile/
- `routes/profile/account-summary.js`：profile count helper (account summary).
- `routes/profile/account.js`：profile count helper (account).
- `routes/profile/pages.js`：profile page route.
- `routes/profile/public-profile-base-privacy.js`：profile helper (public profile base privacy).
- `routes/profile/public-profile-base-state.js`：profile state helper (public profile base state).
- `routes/profile/public-profile-base.js`：profile helper (public profile base).
- `routes/profile/public-profile-data.js`：profile data helper (public profile data).
- `routes/profile/public-profile-posts.js`：profile posts helper (public profile posts).
- `routes/profile/public-profile-relations.js`：profile helper (public profile relations).
- `routes/profile/public-profile-render.js`：profile helper (public profile render).
- `routes/profile/public-profile-social.js`：profile helper (public profile social).
- `routes/profile/public-profile-target.js`：profile helper (public profile target).
- `routes/profile/public-profile-view.js`：profile helper (public profile view).
- `routes/profile/public-profile.js`：profile helper (public profile).
- `routes/profile/settings-data.js`：profile data helper (settings data).
- `routes/profile/settings-load.js`：profile load helper (settings load).
- `routes/profile/settings-page.js`：profile page/helper (settings page).
- `routes/profile/shared-auth.js`：profile shared helper (shared auth).
- `routes/profile/shared-phone.js`：profile shared helper (shared phone).
- `routes/profile/shared-settings.js`：profile shared helper (shared settings).
- `routes/profile/shared-upload.js`：profile shared helper (shared upload).
- `routes/profile/shared.js`：profile shared helper/context.
- `routes/profile/social-favorites.js`：profile favorite helper (social favorites).
- `routes/profile/social-followers.js`：profile follow helper (social followers).
- `routes/profile/social-my-posts.js`：profile posts helper (social my posts).
- `routes/profile/social.js`：profile helper (social).
- `routes/profile/update-request.js`：profile request helper (update request).
- `routes/profile/update-save.js`：profile update flow (update save).
- `routes/profile/update.js`：profile update flow (update).
- `routes/profile/uploads-admin.js`：profile load helper (uploads admin).
- `routes/profile/uploads-avatar.js`：profile load helper (uploads avatar).
- `routes/profile/uploads-file.js`：profile load helper (uploads file).
- `routes/profile/uploads-image.js`：profile load helper (uploads image).
- `routes/profile/uploads-media.js`：profile load helper (uploads media).
- `routes/profile/uploads-user.js`：profile load helper (uploads user).
- `routes/profile/uploads.js`：profile load helper (uploads).

### routes/social/
- `routes/social/favorites-add.js`：social favorite helper (favorites add).
- `routes/social/favorites-list.js`：social list helper (favorites list).
- `routes/social/favorites-remove.js`：social favorite helper (favorites remove).
- `routes/social/favorites-status.js`：social status helper (favorites status).
- `routes/social/favorites.js`：social favorite helper (favorites).
- `routes/social/follow-add.js`：social follow helper (follow add).
- `routes/social/follow-followers.js`：social follow helper (follow followers).
- `routes/social/follow-listing.js`：social list helper (follow listing).
- `routes/social/follow-remove.js`：social follow helper (follow remove).
- `routes/social/follow-status.js`：social status helper (follow status).
- `routes/social/follow.js`：social follow helper (follow).
- `routes/social/messages-conversation.js`：social conversation helper (messages conversation).
- `routes/social/messages-count.js`：social count helper (messages count).
- `routes/social/messages-data-conversation.js`：social data helper (messages data conversation).
- `routes/social/messages-data-count.js`：social data helper (messages data count).
- `routes/social/messages-data-read.js`：social data helper (messages data read).
- `routes/social/messages-data-send.js`：social data helper (messages data send).
- `routes/social/messages-data.js`：social data helper (messages data).
- `routes/social/messages-list.js`：social list helper (messages list).
- `routes/social/messages-read.js`：social read flow (messages read).
- `routes/social/messages-send.js`：social send flow (messages send).
- `routes/social/messages.js`：social message helper (messages).
- `routes/social/notifications-delete.js`：social delete flow (notifications delete).
- `routes/social/notifications-list.js`：social list helper (notifications list).
- `routes/social/notifications-mutation-shared.js`：social shared helper (notifications mutation shared).
- `routes/social/notifications-mutations.js`：social notification helper (notifications mutations).
- `routes/social/notifications-read.js`：social read flow (notifications read).
- `routes/social/notifications.js`：social notification helper (notifications).
- `routes/social/pages.js`：social page route.
- `routes/social/shared-context.js`：social shared helper (shared context).
- `routes/social/shared-friends.js`：social shared helper (shared friends).
- `routes/social/shared-login.js`：social shared helper (shared login).
- `routes/social/shared-messages.js`：social shared helper (shared messages).
- `routes/social/shared-notifications.js`：social shared helper (shared notifications).
- `routes/social/shared.js`：social shared helper/context.

### routes/commerce/
- `routes/commerce/pages.js`：commerce page route.
- `routes/commerce/purchase-state.js`：commerce state helper (purchase state).
- `routes/commerce/purchase.js`：commerce helper (purchase).
- `routes/commerce/recharge-order.js`：commerce recharge helper (recharge order).
- `routes/commerce/recharge-page-data.js`：commerce page/helper (recharge page data).
- `routes/commerce/recharge-page-props.js`：commerce page/helper (recharge page props).
- `routes/commerce/recharge-page-render.js`：commerce page/helper (recharge page render).
- `routes/commerce/recharge-page.js`：commerce page/helper (recharge page).
- `routes/commerce/recharge-result.js`：commerce recharge helper (recharge result).
- `routes/commerce/recharge-submit-execute.js`：commerce execution step (recharge submit execute).
- `routes/commerce/recharge-submit-request.js`：commerce request helper (recharge submit request).
- `routes/commerce/recharge-submit.js`：commerce recharge helper (recharge submit).
- `routes/commerce/recharge.js`：commerce recharge helper (recharge).
- `routes/commerce/redeem-api.js`：commerce API route/helper (redeem api).
- `routes/commerce/redeem-data.js`：commerce data helper (redeem data).
- `routes/commerce/redeem-helpers.js`：commerce redeem helper (redeem helpers).
- `routes/commerce/redeem-login.js`：commerce redeem helper (redeem login).
- `routes/commerce/redeem-logs.js`：commerce redeem helper (redeem logs).
- `routes/commerce/redeem-page.js`：commerce page/helper (redeem page).
- `routes/commerce/redeem-transaction-apply.js`：commerce redeem helper (redeem transaction apply).
- `routes/commerce/redeem-transaction-run.js`：commerce execution step (redeem transaction run).
- `routes/commerce/redeem-transaction-validate.js`：commerce redeem helper (redeem transaction validate).
- `routes/commerce/redeem-transaction.js`：commerce redeem helper (redeem transaction).
- `routes/commerce/redeem.js`：commerce redeem helper (redeem).
- `routes/commerce/shared-context-base.js`：commerce shared helper (shared context base).
- `routes/commerce/shared-context-payments.js`：commerce shared helper (shared context payments).
- `routes/commerce/shared-context-transactions.js`：commerce shared helper (shared context transactions).
- `routes/commerce/shared-context.js`：commerce shared helper (shared context).
- `routes/commerce/shared-login.js`：commerce shared helper (shared login).
- `routes/commerce/shared.js`：commerce shared helper/context.
- `routes/commerce/vip-plan.js`：commerce vip helper (vip plan).
- `routes/commerce/vip-subscribe.js`：commerce vip helper (vip subscribe).
- `routes/commerce/vip.js`：commerce vip helper (vip).

### routes/feed/
- `routes/feed/api-featured.js`：feed API route/helper (api featured).
- `routes/feed/api-hot.js`：feed API route/helper (api hot).
- `routes/feed/api-random.js`：feed API route/helper (api random).
- `routes/feed/api-sticky.js`：feed API route/helper (api sticky).
- `routes/feed/api.js`：feed API route/helper (api).
- `routes/feed/categories.js`：feed helper (categories).
- `routes/feed/category-access.js`：feed access helper (category access).
- `routes/feed/category-list-response.js`：feed response helper (category list response).
- `routes/feed/category-list.js`：feed list helper (category list).
- `routes/feed/category-overview-data-load.js`：feed data helper (category overview data load).
- `routes/feed/category-overview-data-request.js`：feed data helper (category overview data request).
- `routes/feed/category-overview-data-response.js`：feed data helper (category overview data response).
- `routes/feed/category-overview-data-selection.js`：feed data helper (category overview data selection).
- `routes/feed/category-overview-data.js`：feed data helper (category overview data).
- `routes/feed/category-overview-feed-posts.js`：feed category helper (category overview feed posts).
- `routes/feed/category-overview-feed-random.js`：feed category helper (category overview feed random).
- `routes/feed/category-overview-feed-users.js`：feed category helper (category overview feed users).
- `routes/feed/category-overview-feed.js`：feed category helper (category overview feed).
- `routes/feed/category-overview-queries.js`：feed category helper (category overview queries).
- `routes/feed/category-overview-stats-categories.js`：feed stats helper (category overview stats categories).
- `routes/feed/category-overview-stats-current.js`：feed stats helper (category overview stats current).
- `routes/feed/category-overview-stats-total.js`：feed stats helper (category overview stats total).
- `routes/feed/category-overview-stats.js`：feed stats helper (category overview stats).
- `routes/feed/category-overview.js`：feed category helper (category overview).
- `routes/feed/category-page-data-category.js`：feed page/helper (category page data category).
- `routes/feed/category-page-data-load.js`：feed page/helper (category page data load).
- `routes/feed/category-page-data-posts.js`：feed page/helper (category page data posts).
- `routes/feed/category-page-data-queries.js`：feed page/helper (category page data queries).
- `routes/feed/category-page-data-request.js`：feed page/helper (category page data request).
- `routes/feed/category-page-data-response.js`：feed page/helper (category page data response).
- `routes/feed/category-page-data-state.js`：feed page/helper (category page data state).
- `routes/feed/category-page-data-where.js`：feed page/helper (category page data where).
- `routes/feed/category-page-data.js`：feed page/helper (category page data).
- `routes/feed/category-page.js`：feed page/helper (category page).
- `routes/feed/context-base.js`：feed helper (context base).
- `routes/feed/context-display.js`：feed helper (context display).
- `routes/feed/context-queries.js`：feed helper (context queries).
- `routes/feed/context.js`：feed helper (context).
- `routes/feed/feed-access.js`：feed access helper (feed access).
- `routes/feed/home-data-request.js`：feed data helper (home data request).
- `routes/feed/home-data-state.js`：feed data helper (home data state).
- `routes/feed/home-data.js`：feed data helper (home data).
- `routes/feed/home-queries-featured.js`：feed home feed helper (home queries featured).
- `routes/feed/home-queries-feed.js`：feed home feed helper (home queries feed).
- `routes/feed/home-queries-posts.js`：feed home feed helper (home queries posts).
- `routes/feed/home-queries-sidebars.js`：feed home feed helper (home queries sidebars).
- `routes/feed/home-queries-sticky.js`：feed home feed helper (home queries sticky).
- `routes/feed/home-queries-total.js`：feed home feed helper (home queries total).
- `routes/feed/home-queries.js`：feed home feed helper (home queries).
- `routes/feed/home.js`：feed home feed helper (home).
- `routes/feed/hot-data-request.js`：feed data helper (hot data request).
- `routes/feed/hot-data.js`：feed data helper (hot data).
- `routes/feed/hot-queries-announcements.js`：feed hot feed helper (hot queries announcements).
- `routes/feed/hot-queries-posts.js`：feed hot feed helper (hot queries posts).
- `routes/feed/hot-queries-random.js`：feed hot feed helper (hot queries random).
- `routes/feed/hot-queries-stats.js`：feed stats helper (hot queries stats).
- `routes/feed/hot-queries-users.js`：feed hot feed helper (hot queries users).
- `routes/feed/hot-queries.js`：feed hot feed helper (hot queries).
- `routes/feed/hot.js`：feed hot feed helper (hot).
- `routes/feed/search-request.js`：feed request helper (search request).
- `routes/feed/search-response.js`：feed response helper (search response).
- `routes/feed/search.js`：feed helper (search).
- `routes/feed/shared.js`：feed shared helper/context.

### routes/posts/
- `routes/posts/comment-write-access.js`：posts access helper (comment write access).
- `routes/posts/comment-write-notify.js`：posts notify logic (comment write notify).
- `routes/posts/comment-write-sql.js`：posts comment helper (comment write sql).
- `routes/posts/comment-write-transaction-access.js`：posts access helper (comment write transaction access).
- `routes/posts/comment-write-transaction-detail.js`：posts comment helper (comment write transaction detail).
- `routes/posts/comment-write-transaction-finalize.js`：posts comment helper (comment write transaction finalize).
- `routes/posts/comment-write-transaction-insert.js`：posts insert logic (comment write transaction insert).
- `routes/posts/comment-write-transaction-parent.js`：posts comment helper (comment write transaction parent).
- `routes/posts/comment-write-transaction-post.js`：posts comment helper (comment write transaction post).
- `routes/posts/comment-write-transaction-prepare.js`：posts prepare step (comment write transaction prepare).
- `routes/posts/comment-write-transaction-run.js`：posts execution step (comment write transaction run).
- `routes/posts/comment-write-transaction.js`：posts comment helper (comment write transaction).
- `routes/posts/comment-write.js`：posts comment helper (comment write).
- `routes/posts/comments-create-post-handler.js`：posts handler (comments create post handler).
- `routes/posts/comments-create-post.js`：posts create flow (comments create post).
- `routes/posts/comments-create-reply-handler.js`：posts handler (comments create reply handler).
- `routes/posts/comments-create-reply-request.js`：posts request helper (comments create reply request).
- `routes/posts/comments-create-reply-target.js`：posts create flow (comments create reply target).
- `routes/posts/comments-create-reply.js`：posts create flow (comments create reply).
- `routes/posts/comments-create.js`：posts create flow (comments create).
- `routes/posts/comments-delete-access.js`：posts access helper (comments delete access).
- `routes/posts/comments-delete-execute.js`：posts execution step (comments delete execute).
- `routes/posts/comments-delete-request.js`：posts request helper (comments delete request).
- `routes/posts/comments-delete-tree.js`：posts delete flow (comments delete tree).
- `routes/posts/comments-delete.js`：posts delete flow (comments delete).
- `routes/posts/comments-list.js`：posts list helper (comments list).
- `routes/posts/comments-mutations.js`：posts comment helper (comments mutations).
- `routes/posts/comments.js`：posts comment helper (comments).
- `routes/posts/create-page.js`：posts page/helper (create page).
- `routes/posts/create-persist-insert.js`：posts insert logic (create persist insert).
- `routes/posts/create-persist-notify.js`：posts notify logic (create persist notify).
- `routes/posts/create-persist-response.js`：posts response helper (create persist response).
- `routes/posts/create-persist.js`：posts create flow (create persist).
- `routes/posts/create-prepare-blocks.js`：posts prepare step (create prepare blocks).
- `routes/posts/create-prepare-request.js`：posts request helper (create prepare request).
- `routes/posts/create-prepare-review.js`：posts prepare step (create prepare review).
- `routes/posts/create-prepare-state.js`：posts state helper (create prepare state).
- `routes/posts/create-prepare.js`：posts prepare step (create prepare).
- `routes/posts/create.js`：posts create flow (create).
- `routes/posts/detail-data-access.js`：posts data helper (detail data access).
- `routes/posts/detail-data-edit-window.js`：posts data helper (detail data edit window).
- `routes/posts/detail-data-load.js`：posts data helper (detail data load).
- `routes/posts/detail-data-post.js`：posts data helper (detail data post).
- `routes/posts/detail-data-response.js`：posts data helper (detail data response).
- `routes/posts/detail-data-state.js`：posts data helper (detail data state).
- `routes/posts/detail-data.js`：posts data helper (detail data).
- `routes/posts/detail-queries-base.js`：posts helper (detail queries base).
- `routes/posts/detail-queries-surroundings-comments.js`：posts comment helper (detail queries surroundings comments).
- `routes/posts/detail-queries-surroundings-engagement.js`：posts helper (detail queries surroundings engagement).
- `routes/posts/detail-queries-surroundings-random.js`：posts helper (detail queries surroundings random).
- `routes/posts/detail-queries-surroundings-users.js`：posts user helper (detail queries surroundings users).
- `routes/posts/detail-queries-surroundings.js`：posts helper (detail queries surroundings).
- `routes/posts/detail-queries-vote.js`：posts vote helper (detail queries vote).
- `routes/posts/detail-queries.js`：posts helper (detail queries).
- `routes/posts/detail.js`：posts helper (detail).
- `routes/posts/edit-page.js`：posts page/helper (edit page).
- `routes/posts/interaction.js`：posts helper (interaction).
- `routes/posts/page.js`：posts page route.
- `routes/posts/reactions-like.js`：posts helper (reactions like).
- `routes/posts/reactions-report-prepare.js`：posts prepare step (reactions report prepare).
- `routes/posts/reactions-report-submit.js`：posts helper (reactions report submit).
- `routes/posts/reactions-report.js`：posts helper (reactions report).
- `routes/posts/reactions-unlike.js`：posts helper (reactions unlike).
- `routes/posts/reactions.js`：posts helper (reactions).
- `routes/posts/shared-comment.js`：posts shared helper (shared comment).
- `routes/posts/shared-context.js`：posts shared helper (shared context).
- `routes/posts/shared-login.js`：posts shared helper (shared login).
- `routes/posts/shared-post-context-build-access.js`：posts shared helper (shared post context build access).
- `routes/posts/shared-post-context-build-category.js`：posts shared helper (shared post context build category).
- `routes/posts/shared-post-context-build-core.js`：posts shared helper (shared post context build core).
- `routes/posts/shared-post-context-build-display.js`：posts shared helper (shared post context build display).
- `routes/posts/shared-post-context-build.js`：posts shared helper (shared post context build).
- `routes/posts/shared-post-context-defaults.js`：posts shared helper (shared post context defaults).
- `routes/posts/shared-post-context.js`：posts shared helper (shared post context).
- `routes/posts/shared.js`：posts shared helper/context.
- `routes/posts/update.js`：posts update flow (update).

### routes/admin/
- `routes/admin/ads-get.js`：admin ads helper (ads get).
- `routes/admin/ads-save.js`：admin ads helper (ads save).
- `routes/admin/ads-shared.js`：admin shared helper (ads shared).
- `routes/admin/ads.js`：admin ads helper (ads).
- `routes/admin/categories.js`：admin helper (categories).
- `routes/admin/content.js`：admin helper (content).
- `routes/admin/dashboard-activity.js`：admin dashboard helper (dashboard activity).
- `routes/admin/dashboard-queues-forbidden.js`：admin dashboard helper (dashboard queues forbidden).
- `routes/admin/dashboard-queues-pending.js`：admin dashboard helper (dashboard queues pending).
- `routes/admin/dashboard-queues-reports.js`：admin dashboard helper (dashboard queues reports).
- `routes/admin/dashboard-queues-violations.js`：admin dashboard helper (dashboard queues violations).
- `routes/admin/dashboard-queues.js`：admin dashboard helper (dashboard queues).
- `routes/admin/dashboard-stats.js`：admin stats helper (dashboard stats).
- `routes/admin/dashboard.js`：admin dashboard helper (dashboard).
- `routes/admin/moderation.js`：admin helper (moderation + ai models).
- `routes/admin/pages-ads.js`：admin page/helper (pages ads).
- `routes/admin/pages-categories.js`：admin page/helper (pages categories).
- `routes/admin/pages-payments.js`：admin page/helper (pages payments).
- `routes/admin/pages-posts.js`：admin page/helper (pages posts).
- `routes/admin/pages-promo.js`：admin page/helper (pages promo).
- `routes/admin/pages-redeem-codes.js`：admin page/helper (pages redeem codes).
- `routes/admin/pages-settings.js`：admin page/helper (pages settings).
- `routes/admin/pages-shared.js`：admin shared helper (pages shared).
- `routes/admin/pages-users.js`：admin page/helper (pages users).
- `routes/admin/pages.js`：admin page route.
- `routes/admin/payments.js`：admin payment helper (payments).
- `routes/admin/posts.js`：admin posts helper (posts).
- `routes/admin/promo.js`：admin promo helper (promo).
- `routes/admin/redeem-codes.js`：admin redeem helper (redeem codes).
- `routes/admin/settings-get.js`：admin settings helper (settings get).
- `routes/admin/settings-save.js`：admin settings helper (settings save).
- `routes/admin/settings-test-email.js`：admin settings helper (settings test email).
- `routes/admin/settings.js`：admin settings helper (settings).
- `routes/admin/shared.js`：admin shared helper/context.
- `routes/admin/users.js`：admin user helper (users).

### routes/admin/categories/
- `routes/admin/categories/access-grant.js`：admin/categories access helper (access grant).
- `routes/admin/categories/access-list.js`：admin/categories access helper (access list).
- `routes/admin/categories/access-revoke.js`：admin/categories access helper (access revoke).
- `routes/admin/categories/access-shared.js`：admin/categories shared helper (access shared).
- `routes/admin/categories/access.js`：admin/categories access helper (access).
- `routes/admin/categories/create.js`：admin/categories create flow (create).
- `routes/admin/categories/crud.js`：admin/categories helper (crud).
- `routes/admin/categories/delete.js`：admin/categories delete flow (delete).
- `routes/admin/categories/list.js`：admin/categories list helper (list).
- `routes/admin/categories/normalize.js`：admin/categories helper (normalize).
- `routes/admin/categories/update.js`：admin/categories update flow (update).
- `routes/admin/categories/upload-icon.js`：admin/categories load helper (upload icon).
- `routes/admin/categories/write.js`：admin/categories helper (write).

### routes/admin/moderation/
- `routes/admin/moderation/forbidden-words.js`：admin/moderation helper (forbidden words).
- `routes/admin/moderation/ai-models.js`：admin/moderation helper (AI model catalog fetch).
- `routes/admin/moderation/post-reviews-action-handler.js`：admin/moderation handler (post reviews action handler).
- `routes/admin/moderation/post-reviews-action-load.js`：admin/moderation load helper (post reviews action load).
- `routes/admin/moderation/post-reviews-action-request.js`：admin/moderation request helper (post reviews action request).
- `routes/admin/moderation/post-reviews-action-run.js`：admin/moderation execution step (post reviews action run).
- `routes/admin/moderation/post-reviews-action-shared.js`：admin/moderation shared helper (post reviews action shared).
- `routes/admin/moderation/post-reviews-action.js`：admin/moderation helper (post reviews action).
- `routes/admin/moderation/post-reviews-decision-action.js`：admin/moderation helper (post reviews decision action).
- `routes/admin/moderation/post-reviews-decision-notify.js`：admin/moderation notify logic (post reviews decision notify).
- `routes/admin/moderation/post-reviews-decision.js`：admin/moderation helper (post reviews decision).
- `routes/admin/moderation/post-reviews-list.js`：admin/moderation list helper (post reviews list).
- `routes/admin/moderation/post-reviews.js`：admin/moderation helper (post reviews).

### routes/admin/posts/
- `routes/admin/posts/delete.js`：admin/posts delete flow (delete).
- `routes/admin/posts/featured.js`：admin/posts helper (featured).
- `routes/admin/posts/hide.js`：admin/posts helper (hide).
- `routes/admin/posts/move-category.js`：admin/posts category helper (move category).
- `routes/admin/posts/purchases.js`：admin/posts helper (purchases).
- `routes/admin/posts/review.js`：admin/posts helper (review).
- `routes/admin/posts/status-shared.js`：admin/posts shared helper (status shared).
- `routes/admin/posts/status.js`：admin/posts status helper (status).
- `routes/admin/posts/sticky.js`：admin/posts helper (sticky).

### routes/admin/promo/
- `routes/admin/promo/approve-execute.js`：admin/promo execution step (approve execute).
- `routes/admin/promo/approve-request.js`：admin/promo request helper (approve request).
- `routes/admin/promo/approve.js`：admin/promo helper (approve).
- `routes/admin/promo/reject-execute.js`：admin/promo execution step (reject execute).
- `routes/admin/promo/reject-request.js`：admin/promo request helper (reject request).
- `routes/admin/promo/reject.js`：admin/promo helper (reject).
- `routes/admin/promo/requests.js`：admin/promo request helper (requests).
- `routes/admin/promo/reviews.js`：admin/promo helper (reviews).
- `routes/admin/promo/shared.js`：admin/promo shared helper/context.

### routes/admin/redeem-codes/
- `routes/admin/redeem-codes/gifts-dispatch.js`：admin/redeem-codes helper (gifts dispatch).
- `routes/admin/redeem-codes/gifts-lookup.js`：admin/redeem-codes helper (gifts lookup).
- `routes/admin/redeem-codes/gifts-notify.js`：admin/redeem-codes notify logic (gifts notify).
- `routes/admin/redeem-codes/gifts-parse.js`：admin/redeem-codes helper (gifts parse).
- `routes/admin/redeem-codes/gifts-write.js`：admin/redeem-codes helper (gifts write).
- `routes/admin/redeem-codes/gifts.js`：admin/redeem-codes helper (gifts).
- `routes/admin/redeem-codes/management-create-execute.js`：admin/redeem-codes execution step (management create execute).
- `routes/admin/redeem-codes/management-create-request.js`：admin/redeem-codes request helper (management create request).
- `routes/admin/redeem-codes/management-create.js`：admin/redeem-codes create flow (management create).
- `routes/admin/redeem-codes/management-list.js`：admin/redeem-codes list helper (management list).
- `routes/admin/redeem-codes/management-shared.js`：admin/redeem-codes shared helper (management shared).
- `routes/admin/redeem-codes/management-toggle.js`：admin/redeem-codes helper (management toggle).
- `routes/admin/redeem-codes/management.js`：admin/redeem-codes helper (management).

### routes/admin/users/
- `routes/admin/users/credentials-bundle.js`：admin/users helper (credentials bundle).
- `routes/admin/users/credentials-password.js`：admin/users helper (credentials password).
- `routes/admin/users/credentials-security.js`：admin/users helper (credentials security).
- `routes/admin/users/credentials-shared.js`：admin/users shared helper (credentials shared).
- `routes/admin/users/credentials.js`：admin/users helper (credentials).
- `routes/admin/users/points-request.js`：admin/users request helper (points request).
- `routes/admin/users/points-write.js`：admin/users helper (points write).
- `routes/admin/users/points.js`：admin/users helper (points).
- `routes/admin/users/shared.js`：admin/users shared helper/context.
- `routes/admin/users/status-login.js`：admin/users status helper (status login).
- `routes/admin/users/status-vip.js`：admin/users status helper (status vip).
- `routes/admin/users/status.js`：admin/users status helper (status).

### views/
- `views/404.ejs`：404 error page template.
- `views/about.ejs`：About page template.
- `views/account-recovery.ejs`：Account recovery page template.
- `views/categories.ejs`：Admin category management page template.
- `views/category-access.ejs`：Category access management page template.
- `views/category.ejs`：Category feed page template.
- `views/create-post.ejs`：Post create page template.
- `views/database-setup.ejs`：Database setup page template.
- `views/error.ejs`：Generic error page template.
- `views/favorites.ejs`：Favorites page template.
- `views/followers.ejs`：Followers page template.
- `views/footer.ejs`：Shared footer partial.
- `views/forgot-password.ejs`：Forgot password page template.
- `views/help.ejs`：Help center page template.
- `views/hot.ejs`：Hot feed page template.
- `views/index.ejs`：Home feed page template.
- `views/login.ejs`：Login page template.
- `views/messages.ejs`：Messages page template.
- `views/my-posts.ejs`：My posts page template.
- `views/nav.ejs`：Shared top navigation partial.
- `views/notifications.ejs`：Notifications page template.
- `views/post-detail.ejs`：Post detail page template.
- `views/preview.ejs`：Post preview page template.
- `views/profile.ejs`：My profile page template.
- `views/public-profile.ejs`：Public profile page template.
- `views/recharge-result.ejs`：Recharge result page template.
- `views/redeem.ejs`：Redeem code page template.
- `views/register.ejs`：Register page template.
- `views/search.ejs`：Search page template.
- `views/settings.ejs`：Admin settings page template.
- `views/tos.ejs`：Terms / privacy page template.
- `views/wallet.ejs`：Wallet / points / VIP page template.

### views/admin/
- `views/admin/ads.ejs`：Admin page template (ads).
- `views/admin/categories.ejs`：Admin page template (categories).
- `views/admin/dashboard.ejs`：Admin page template (dashboard).
- `views/admin/payments.ejs`：Admin page template (payments).
- `views/admin/posts.ejs`：Admin page template (posts).
- `views/admin/promo.ejs`：Admin page template (promo).
- `views/admin/redeem-codes.ejs`：Admin page template (redeem codes).
- `views/admin/settings.ejs`：Admin page template (settings).
- `views/admin/users.ejs`：Admin page template (users).


### admin-react/
- `admin-react/src/AdminApp.jsx`：一体化 React 后台根组件与 hash 路由菜单。
- `admin-react/src/Sidebar.jsx`：一体化后台侧栏。
- `admin-react/src/pages/*.jsx`：各管理页面（仪表盘/用户/帖子/分类/审核/模块功能等）。
- `admin-react/src/shared/api_new.js`：管理端 fetch 封装。
- `admin-react/dist/app.js`：esbuild 打包产物，由 `/admin/app` 加载。
- `admin-react/public/app.css`：一体化后台样式。


### modules/ 顶层文件
- `modules/loader.js`：模块加载器，自动扫描 `modules/*/index.js`，并注入 `hooks`、`nav`、`sidebar`、`script`、`style` 注册能力。

### modules/announcement/
- `modules/announcement/index.js`：Announcement module: nav/sidebar injection plus admin CRUD.
- `modules/announcement/views/admin-announcements.ejs`：Announcement admin page template.

### modules/ban/
- `modules/ban/index.js`：Ban module: admin ban management page and helpers.
- `modules/ban/views/admin-ban.ejs`：Ban management page template.

### modules/emoji/
- `modules/emoji/emoji-data.js`：emoji helper (emoji data).
- `modules/emoji/index.js`：Emoji module: emoji data API and picker script wiring.
- `modules/emoji/public/emoji-picker.js`：Emoji picker client asset.

### modules/exp/
- `modules/exp/index.js`：Exp module: exp logs page and leaderboard sidebar.
- `modules/exp/views/exp-logs.ejs`：Exp logs page template.

### modules/friends/
- `modules/friends/index.js`：Friends module: mutual follows / friend requests.
- `modules/friends/views/friend-requests.ejs`：Friend requests page template.
- `modules/friends/views/friends.ejs`：Friends page template.

### modules/help/
- `modules/help/index.js`：Help center module: seeded help articles and admin editor.
- `modules/help/views/admin-help-edit.ejs`：Help center admin editor page template.
- `modules/help/views/admin-help.ejs`：Help center admin list page template.
- `modules/help/views/help.ejs`：Help center public page template.

### modules/mention/
- `modules/mention/index.js`：Mention module: @ notifications and user suggestion API.

### modules/permissions/
- `modules/permissions/index.js`：Permissions module: user permission management.
- `modules/permissions/views/admin-permissions.ejs`：Permissions admin page template.

### modules/poll/
- `modules/poll/index.js`：Poll/vote module: post vote state and vote submission.

### modules/reply/
- `-` 空目录 / 预留目录

### modules/reward/
- `modules/reward/index.js`：Global reward module: admin exp reward tools.
- `modules/reward/views/admin-rewards.ejs`：Global reward admin page template.

### modules/search/
- `modules/search/index.js`：Search module: search API, suggestions, and cache.
- `modules/search/utils/cache.js`：search helper (cache).
- `modules/search/utils/synonyms.js`：search helper (synonyms).

### modules/tip/
- `modules/tip/index.js`：Tip module: exp tipping, leaderboard, and history.

### public/css/
- `public/css/style.css`：Global stylesheet.

### public/js/
- `public/js/emoji-picker.js`：Emoji picker runtime script.
- `public/js/lazy-media.js`：Lazy-load media helper.
- `public/js/mention-suggest.js`：Client-side @mention autocomplete.
- `public/js/safe-dom.js`：Safe DOM helper for client-side rendering.
- `public/js/site-translation.js`：Site translation / localization helper.

### public/images/
- `public/images/sudocg-logo.svg`：Static image asset.

### public/uploads/images/
- `public/uploads/images/img_1782543648933_993.png`：Runtime uploaded image asset.
- `public/uploads/images/img_1782543751598_626.svg`：Runtime uploaded image asset.
- `public/uploads/images/img_1782548975288_810.png`：Runtime uploaded image asset.
- `public/uploads/images/img_1782607833523_299.png`：Runtime uploaded image asset.
- `public/uploads/images/img_1782683722072_252.png`：Runtime uploaded image asset.
- `public/uploads/images/img_1782683750717_122.png`：Runtime uploaded image asset.
- `public/uploads/images/img_1782683817977_334.png`：Runtime uploaded image asset.
- `public/uploads/images/img_1782683881343_95.png`：Runtime uploaded image asset.
- `public/uploads/images/img_1782684546713_959.png`：Runtime uploaded image asset.

### public/uploads/files/
- `public/uploads/files/file_1782543648946_268.txt`：Runtime uploaded file asset.
- `public/uploads/files/file_1782548975308_822.txt`：Runtime uploaded file asset.

### work/
- `work/update_admin_password.sh`：Maintenance shell script (update admin password).
- `work/update_domain_redirect.sh`：Maintenance shell script (update domain redirect).

### 空目录 / 预留目录
- `modules/reply/`：目前只有空目录，没有正式文件，属于预留模块位。
- `modules/reply/views/`：空目录。
- `modules/search/views/`：空目录，但 search 模块本体已加载，像是预留模板位。
- `modules/tip/views/`：空目录，但 tip 模块本体已加载，像是预留模板位。

## 5. 主要职责

### 5.1 入口层

- `app.js`：应用启动、全局 middleware、session、静态资源、视图引擎、数据库初始化、模块装载。
- `config/settings.json`：站点运行时配置缓存，包括邮件、站点、广告、验证码、VIP、充值等。
- `config/database.json`：数据库初始化向导保存的运行时配置缓存。
- `db/init.js`：数据库建表、补字段、索引、默认数据、触发器和迁移逻辑。

### 5.2 模块层

- `modules/loader.js`：扫描 `modules/*/index.js`，加载模块路由、hook、样式和脚本。
- `modules/help`：帮助中心与后台帮助文章管理。
- `modules/announcement`：公告注入与后台公告 CRUD。
- `modules/friends`：好友与互相关注逻辑。
- `modules/mention`：@ 提醒和用户联想。
- `modules/poll`：投票模块和投票状态管理。
- `modules/tip`：打赏/积分转移。
- `modules/search`：搜索缓存、联想和检索。
- `modules/exp`：经验值日志和排行榜。
- `modules/reward`：全站奖励工具。
- `modules/ban`、`modules/permissions`：后台封禁和权限管理。

### 5.3 路由层

- `routes/auth/*`：登录、注册、验证码、找回和认证 API。
- `routes/profile/*`：个人中心、设置、上传、公开资料。
- `routes/feed/*`：首页、热榜、分类页、搜索和 feed API。
- `routes/posts/*`：发帖、编辑、详情、评论和反应。
- `routes/social/*`：收藏、通知、私信、关注和好友。
- `routes/commerce/*`：充值、VIP、购买和兑换。
- `routes/admin/*`：后台仪表盘、用户、帖子、分类、支付、设置、公告、兑换码、审核和推广。
- `routes/setup.js`：数据库初始化页面与 API。
- `routes/static-pages.js`：静态页面和退出登录。

### 5.4 视图层

- `views/*.ejs`：公共页面、用户中心、帖子、搜索、消息、设置和错误页。
- `views/admin/*.ejs`：后台页面。
- `modules/*/views/*.ejs`：模块自带页面。

### 5.5 静态资源

- `public/css/style.css`：全站基础样式。
- `public/js/*.js`：前端交互脚本。
- `public/images/*`：站点静态图片。
- `public/uploads/*`：上传文件和图片，属于运行时数据。

## 6. 数据库概览

数据库名由 `.env` 里的 `DB_NAME` 决定，`db/init.js` 会负责建表、补字段和默认数据。当前主要表包括：

- 用户与权限：`users`、`permissions`、`user_permissions`、`bans`、`verification_codes`、`forum_sessions`
- 内容与互动：`posts`、`comments`、`post_likes`、`favorites`、`follows`、`force_follows`、`post_reports`、`post_votes`、`tips`
- 消息与通知：`messages`、`notifications`
- 分类与权限：`categories`、`category_access_grants`
- 经验与积分：`exp_logs`、`balance_point_logs`
- 运营与公告：`announcements`、`tips`、`help_articles`、`forbidden_words`
- 充值与会员：`vip_orders`、`recharge_orders`、`post_purchases`
- 兑换与活动：`promo_requests`、`redemption_codes`、`redemption_logs`、`redemption_gifts`
- 社交扩展：`friends`

### 6.1 核心字段提示

- `users`：`username`、`email`、`phone`、`nickname`、`avatar`、`bio`、`role`、`status`、`is_vip`、`vip_expires_at`、`balance_points`、`level`、`exp`、`login_disabled_reason`、`login_disabled_at`、`login_disabled_by`
- `posts`：`title`、`content`、`user_id`、`category_id`、`status`、`review_status`、`access_type`、`purchase_price`、`vip_level_required`、`review_reason`、`reviewed_at`、`reviewed_by`、`review_deadline`、`exp_awarded`
- `comments`：`post_id`、`user_id`、`parent_id`、`root_id`、`reply_to`、`floor`、`status`
- `categories`：`access_type`、`vip_level_required`、`price`
- `announcements`：`created_by`
- `recharge_orders`：`order_no`、`trade_no`、`payment_method`、`status`、`amount_yuan`
- `post_votes`：`post_id`、`block_key`、`user_id`、`option_index`
- `tips`：`sender_id`、`receiver_id`、`post_id`、`exp_amount`

## 7. 变更记录

### 2026-07-18 一体化后台 `/admin/app` 功能对齐旧版 `/admin`
#### 2026-07-18 启动脚本增强
#### 2026-07-18 一键启动器
- 新增 `scripts/bootstrap-and-start.js`：自动 npm install、生成/修复 .env、释放端口、尝试启动 MySQL 服务、多密码探测并建库初始化、启动服务并打开浏览器
- `启动脚本.cmd` 改为调用上述启动器（真正一键）
- `npm run bootstrap` 等价入口

- 重写 `启动脚本.cmd`：自动检查 Node/npm、依赖、`.env`、端口 3000 占用并给出中文排障提示
- 新增 `诊断启动问题.cmd`
- 修复 `package.json` 中 `build:admin` 脚本转义

#### 2026-07-18 补充：入口统一与交互对齐
- 旧版 `/admin` 及 `/admin/users|posts|...`、模块后台页全部 302 到 `/admin/app#/...`
- 顶部导航「管理后台」指向 `/admin/app`
- 用户详情改为表单化操作（密码/密保/经验/积分/VIP/通知/小黑屋/登录控制/删除）
- 设置页经验字段路径对齐 `commerce.expRewards.*` / `commerce.expDailyLimits.*`
- 兑换码支持批量数量与每人限制；帖子列表展示访问类型与价格


目标：让 React 一体化后台完整覆盖旧版 EJS 后台与模块后台能力，并补齐后端 API 缺口。

#### 后端
- 注册原币管理路由 `routes/admin/original-coins.js` 到 `routes/admin/content.js`
- `app.js` 注入 `addOriginalCoins` / `getOriginalCoinBalance` / `getOriginalCoinLogs` / `cleanupUserAssociations`
- 新增 `GET /api/admin/dashboard`（`routes/admin/dashboard-api.js`）
- 新增 `GET /api/admin/users`、`DELETE /api/admin/users/:id`
- 新增 `GET /api/admin/posts`（含分类列表）
- 公告更新同时支持 `PUT/POST /api/admin/announcements/:id`
- 邀请码 API 改用 `createAdminAuth`，修正 `session.user.id`

#### 前端（admin-react）
- 重写/修复页面：Dashboard、Users、Posts、Categories、Bans、Moderation、Announcements、Help、Permissions、Rewards、InviteCodes、OriginalCoins、Settings
- 修复 React state 错误写法（`var x = useState(), setX = x[1]` / `x[0]`）
- 侧栏覆盖全部旧版+模块菜单，支持 hash 路由 `#/users` 等
- 分类授权、图标上传、帖子购买记录、审核/举报/违禁词等能力对齐旧版
- 重新打包 `admin-react/dist/app.js`（esbuild `--charset=utf8`）
- 旧版侧栏增加“一体化后台”入口

#### 验收
- `npm run verify:admin` / `node scripts/verify-admin-parity.js` 静态功能覆盖验收通过
- 本环境因外网限制无法下载 MySQL/Chromium 二进制，未能完成本地浏览器联调；代码与静态验收已就绪

| 日期 | 文件 | 类型 | 状态 | 说明 | 验证 |
|---|---|---|---|---|---|
| 2026-07-18 | `admin-react/src/**` `routes/admin/**` `app.js` `views/admin/_sidebar.ejs` `scripts/verify-admin-parity.js` | 代码 | 已完成 | 一体化后台对齐旧版全部管理功能，补齐 API 与 React 页面缺陷 | `node --check` + `node scripts/verify-admin-parity.js` |



### 7.1 变更台账
| 日期 | 文件 | 类型 | 状态 | 说明 | 验证 |
|---|---|---|---|---|---|
| 2026-07-04 | `PROJECT.md` | 文档 | 已完成 | 重建当前仓库说明文档，补齐目录结构、文件注释、模块职责和数据库概览 | 基于全仓文件扫描与关键入口文件复查 |
| 2026-07-04 | `PROJECT.md` | 文档 | 已完成 | 补充 `app.js` 启动顺序、`modules/loader.js` 副作用、运行产物清理规则和功能速查索引 | 再次对照 `rg --files` 与正文，非依赖文件无遗漏 |
| 2026-07-05 | `routes/posts/create-prepare-state.js` `routes/posts/create-prepare.js` `routes/posts/update.js` | 代码 | 已完成 | 修复发帖/编辑时未读取后台 `loadSettings()` 的问题，AI 审核配置现在会真正参与帖子自动通过/入队判断 | `node -c` 语法检查 + `resolvePostCreateModerationSettings()` 直连验证 |
| 2026-07-05 | `routes/auth/verification-code.js` `routes/auth.js` `utils/app-core.js` | 代码 | 已完成 | 补上注册邮箱验证码发送/校验接口，并让邮件 transporter 兼容数值型 SMTP 端口 | `node -c` 语法检查 + 本地接口联调验证 |
| 2026-07-05 | `utils/media.js` `utils/post-core.js` `views/post-detail.ejs` | 代码 | 已完成 | 给帖子详情页补上媒体可用性判断，缺失的本地封面/图片/附件会显示占位而不是空白大块或 broken media | `Invoke-WebRequest` 路由返回 200 + 占位逻辑渲染校验 |
| 2026-07-05 | `utils/ai-moderation.js` `routes/admin/moderation/ai-models.js` `views/admin/settings.ejs` | 代码 | 已完成 | 新增后台 AI 模型列表自动拉取接口，并把设置页模型输入改成可刷新候选列表 | `node -c` 语法检查 + 设置页自动加载模型列表 |
| 2026-07-05 | `views/admin/settings.ejs` | 代码 | 已完成 | 将 AI 模型候选列表升级为可直接切换的下拉选择，并保留手动输入作为兜底 | 设置页模型下拉联动与手动输入同步 |
| 2026-07-05 | `views/admin/promo.ejs` | 代码 | 已完成 | 把后台宣传奖励页侧栏从 `fixed` 改为 `sticky + grid`，避免控件竖向溢出并统一后台布局 | 读取页面样式后按同类后台页布局调整 |
| 2026-07-05 | `views/admin/posts.ejs` | 代码 | 已完成 | 调整帖子管理页 sidebar 为 `max-height + overflow-y:auto`，避免控件在高视口下撑出一整块空白竖栏 | 通过静态检查布局样式变更完成 |
| 2026-07-05 | `views/admin/redeem-codes.ejs` | 代码 | 已完成 | 调整兑换码管理页 sidebar 为 `max-height + overflow-y:auto`，避免控件在高视口下撑出一整块空白竖栏 | 通过静态检查布局样式变更完成 |
| 2026-07-05 | `views/admin/ads.ejs` | 代码 | 已完成 | 将广告位管理页侧栏改为 `sticky + grid`，避免菜单控件在高视口下竖向溢出 | 复查页面内联样式结构并对齐其它后台页布局 |
| 2026-07-05 | `routes/admin/users/detail.js` `routes/admin/users.js` `views/admin/users.ejs` | 代码 | 已完成 | 补齐用户详情 JSON API，并将用户管理页侧栏改为 `sticky + grid`，避免详情加载报 HTML/JSON 解析错误和菜单竖向溢出 | `node -c` 语法检查 + 前端 `requestJson()` 容错回读 |
| 2026-07-05 | `views/admin/settings.ejs` | 代码 | 已完成 | 删除设置页末尾重复拼接的 footer 和闭合标签，修复后台底部出现两条控件的问题 | 模板尾部结构复查 + 重新渲染确认只保留一条底部 |
| 2026-07-05 | `views/categories.ejs` | 代码 | 已完成 | 分类页广告位改为仅在有可用广告配置时渲染，关闭后台广告总开关后不再显示空壳广告卡片 | 模板条件分支复查，已与首页/热榜/帖子详情的广告渲染方式对齐 |
| 2026-07-05 | `app.js` `routes/feed/category-access.js` `routes/feed/context-display.js` `routes/posts/detail-data-response.js` | 代码 | 已完成 | 将广告总开关下沉到数据注入层，关闭后统一返回空广告位，避免前台各页绕过后台开关继续渲染广告 | 语义复查 + 前台广告位数据源统一收口 |
| 2026-07-05 | `views/categories.ejs` | 代码 | 已完成 | 分类页侧栏广告区块改为整块受后台开关控制，关闭广告时连标题外壳也不再渲染 | 模板条件包裹复查，已避免空标题残留 |

| 2026-07-05 | `utils/invite-codes.js` `routes/auth/register-*.js` `routes/admin/invite-codes.js` `routes/admin/content.js` `db/init` | 代码 | 已完成 | 新增邀请码机制：新建 invite_codes 表和 invited_by 字段，注册时校验邀请码（查 DB），成功后双方各得积分，后台可生成/管理邀请码 | `node -c` 语法检查 + 注册流程联调 |
| 2026-07-05 | `views/create-post.ejs` | 代码 | 已完成 | 修复发帖页 create-post 模板里 `compare` / `image` / `code` 模块的真实 `??` 文案与 `renderModules` 残留括号问题，避免对比控件和图片控件显示乱码问号 | `Node` 扫描确认文件内不再存在 `??` 字符串；终端侧 `Invoke-WebRequest` 无法直连 localhost，页面回放改由浏览器侧观察 |


#### 2026-07-05 邀请码机制

- 新增 `invite_codes` 表：code（唯一）、inviter_id、max_uses、used_count、reward_points、inviter_reward_points、is_active、created_at
- `users` 表新增 `invited_by` 字段记录邀请人 ID
- 注册流程：`register-request.js` 调用 `validateInviteCode()` 查 DB；`register-execute.js` 注册成功后发放积分并记录邀请关系
- 后台 API：`POST /api/admin/invite-codes/generate`（生成）、`GET /api/admin/invite-codes`（列表）、`POST /api/admin/invite-codes/:id/toggle`（停用/启用）
- 后台管理页面待补充（目前只有 API）

### 7.2 当前说明

- `node_modules/` 与 `.git/` 已排除在正文之外。
- `public/uploads/*`、日志、cookie 和临时修复文件都属于运行产物，已单独注明，不当作正式源码。
- `modules/reply/views/`、`modules/search/views/`、`modules/tip/views/` 当前为空，已按预留目录处理。
- 经 `rg --files -g '!node_modules/**' -g '!.git/**' -g '!.reasonix/**'` 对照，正文已覆盖当前仓库 524 个非依赖文件，无遗漏。


### 2026-07-16 代码基因优化（基于 Code Review）
| 文件 | 类型 | 状态 | 说明 | 验证 |
|---|---|---|---|---|
| pp.js | 代码 | 已完成 | 移除 createAlipaySdkFromSettings 残留解构引用（该函数已不在 exports 中） | 
ode -c |
| iews/nav.ejs | 代码 | 已完成 | 修复 <script src> 标签内嵌脚本不执行的问题，拆为独立 <script> 块 | 静态检查 |
| package.json | 配置 | 已完成 | esbuild/playwright/
eact/
eact-dom 移至 devDependencies | 静态检查 |
| public/css/style.css | 样式 | 已完成 | 新增 Shared Components 区块：提取 .alert/.loading-spinner 等通用样式 | 静态检查 |
| iews/login.ejs | 样式 | 已完成 | 移除已提取到 style.css 的 alert/spinner 重复样式，减少首屏 HTML 体积 | 静态检查 |
| 
outes/admin/admin-react.js | 代码 | 已完成 | 添加 [tech-debt] 标注全量数据注入问题，标记 users 查询分页 TODO | 
ode -c |
| modules/*/.gitkeep | 文档 | 已完成 | 为空目录（reply/search/views/tip/views）添加状态标记 | 静态检查 |
### 2026-07-12 电商系统重构：移除支付 + 兑换码重构 + 原币系统

#### 数据库变更
- `redemption_codes` 表新增 `reward_type ENUM('exp','points','vip')` 和 `reward_value INT` 字段
- `redemption_logs` 表新增 `reward_type VARCHAR(20)` 和 `reward_value INT` 字段
- `users` 表新增 `original_coins DECIMAL(12,2)` 字段 + 索引
- 新建 `original_coin_logs` 表（记录原币流水）
- 简化支付方式 ENUM：`vip_orders.payment_method` → ENUM('redeem','points')，`recharge_orders.payment_method` → ENUM('redeem','manual')，`post_purchases.payment_method` → ENUM('points','redeem')
- 新增 `ensureCommerceMigration()` 迁移函数，自动填充现有兑换码的 reward_type/reward_value

#### 移除支付
- 删除 `routes/commerce/hupijiao/` 整个目录（虎皮椒支付模块）
- `utils/commerce-core.js` 移除 `AlipaySdk` 导入和 `createAlipaySdkFromSettings` 函数
- `routes/commerce.js` 移除 hupijiao 路由注册
- `package.json` 移除 `alipay-sdk` 依赖
- `config/settings.json` 移除 wechat/alipay/hupijiao 支付配置
- 视图清理：wallet.ejs 移除支付方式选择器和充值表单，替换为兑换中心入口

#### 兑换码重构
- `redeem-transaction-validate.js` 增强验证逻辑，支持 reward_type 校验
- `redeem-transaction-apply.js` 重写：exp→增加经验值，points→调用 createPointRecharge 创建订单+加积分，vip→调用 extendUserVipMembership 创建订单+延长 VIP
- `redeem-api.js` 返回 rewardType/rewardValue 给前端
- 管理端 `management-create-request.js` 新增 rewardType 参数选择
- 管理端 `management-create-execute.js` 写入 reward_type/reward_value
- `views/admin/redeem-codes.ejs` 生成区域增加奖励类型下拉框，列表增加类型列
- `views/redeem.ejs` 兑换记录显示奖励类型（经验值/积分/VIP）

#### 原币系统
- `utils/commerce-ops.js` 新增 `addOriginalCoins`、`getOriginalCoinBalance`、`getOriginalCoinLogs` 函数
- `routes/admin/original-coins.js` 新管理端 API：`POST /api/admin/original-coins/adjust`、`GET /api/admin/original-coins/logs`
- `routes/admin.js` 注册原币管理路由
- `app.js` 注入原币函数到 helpers
- 钱包页（wallet.ejs）显示原币余额和说明
- 帮助中心（modules/help/index.js）新增"原币系统说明"文章
- 说明文字："原币是用于用户之间和站长换取资源的货币，例如与站长换钱、换物等，详情请联系站长。"

| 2026-07-12 | 见上文 | 代码 | 已完成 | 电商系统重构：移除支付、兑换码支持多类型、原币系统、视图重构 | `node -c` 语法检查 + 配置验证 |

## 8. 启动与加载细节

### 8.1 `app.js` 启动顺序

1. `dotenv` 读取 `.env`，准备运行时环境变量。
2. 创建 Express 应用、端口配置、route cache 和 MySQL pool。
3. 组合 `accessControlHelpers`、`expHelpers`、`commerceOps` 等跨模块 helper。
4. 尝试加载 `db/init.js`，执行建表、补字段、默认数据和 seed。
5. 初始化 `express-mysql-session`，把会话表固定到 `forum_sessions`。
6. 注册 `session`、JSON/urlencoded、静态资源和 EJS 视图目录。
7. 挂载 `static-pages`、`setup` 路由，以及分类图标上传中间件。
8. 在全局请求处理中注入 `res.locals.user`、`res.locals.site`、`res.locals.media` 和广告位信息，并包装 `res.render`。
9. 调用 `loadModules(app, pool, helpers)` 扫描并装载 `modules/*`。
10. 依次挂载 `auth`、`profile`、`feed`、`posts`、`admin`、`commerce`、`social` 路由。
11. 启动 `setInterval`，定时清理过期审核。
12. 调用 `app.listen`，并处理端口占用和进程级异常。

### 8.2 `modules/loader.js` 副作用

- 创建 `app.moduleNavItems`、`app.moduleAdminNavItems`、`app.moduleSidebarItems`、`app.moduleBanners`、`app.moduleScripts`、`app.moduleStyles` 和 `app.hooks`。
- 向 `helpers` 注入 `registerNavItem`、`registerAdminNavItem`、`registerSidebarWidget`、`registerBanner`、`registerHook`、`addScript`、`addStyle`。
- 每个请求都会把模块注册数据注入 `res.locals`，供 EJS 直接渲染。
- 自动扫描 `modules/` 下的子目录，跳过隐藏目录和 `loader` 自身，只加载存在 `index.js` 的模块。
- 如果模块目录带有 `views/`，会把该目录追加进 EJS 搜索路径。
- 如果模块导出 `init(app, pool, helpers)`，会执行初始化并注册路由、hook、导航、脚本和样式。
- 加载完成后会检查重复路由定义，并打印告警，方便排查后注册覆盖前注册的问题。

### 8.3 运行产物与临时文件

- `__*.ejs` 和 `_bt_*.js`：前期编码修复和调试副本，保留用于比对，不作为正式功能源文件。
- `app-run*.log`、`server.*`、`*.log`、`*.err`、`*.out`：运行日志和错误输出，只用于排障。
- `*.cookies`、`cookie.txt`、`cookies.txt`：本地登录态和接口测试产物，可随时重新生成。
- `config/settings.json`、`config/database.json`：运行时缓存，通常由站点设置页或初始化流程写入。
- `public/uploads/*`：用户上传和运行时素材，属于数据而不是代码。
- `fix_*.js`、`analyze_balance.js`：一次性修复或分析脚本，只有在明确需要时才保留和执行。
- `work/*.sh`、`*.cmd`：本地维护脚本，执行前先看内容和影响范围。

### 8.4 功能速查索引

| 功能 | 主要文件 | 备注 |
|---|---|---|
| 登录 / 注册 / 验证码 / 找回 | `routes/auth.js`，`routes/auth/*`，`views/login.ejs`，`views/register.ejs`，`views/forgot-password.ejs`，`views/account-recovery.ejs` | 认证主链路，注册页现在会通过邮箱验证码接口发送和校验验证码 |
| 首页 / 热榜 / 分类 / 搜索 | `routes/feed.js`，`routes/feed/*`，`modules/search/*`，`views/index.ejs`，`views/hot.ejs`，`views/category.ejs`，`views/search.ejs` | feed 与检索入口 |
| 帖子创建 / 详情 / 编辑 / 评论 / 举报 | `routes/posts.js`，`routes/posts/*`，`views/create-post.ejs`，`views/post-detail.ejs`，`views/preview.ejs`，`utils/post-core.js`，`utils/comments.js` | 内容主链路，发帖和编辑会读取后台 AI 审核配置，详情页会对缺失媒体做占位降级 |
| 广告位管理 / 预览 / 保存 | `routes/admin/ads*.js`，`views/admin/ads.ejs` | 广告位配置页侧栏现在采用 `sticky + grid` 布局，防止控件超出视口 |
| 用户管理 / 详情 / 证件 / 状态 | `routes/admin/users*.js`，`views/admin/users.ejs` | 用户管理页现在有独立详情 JSON 接口，且侧栏改为可滚动粘性布局 |
| 社交 / 消息 / 通知 / 关注 / 收藏 / 好友 | `routes/social.js`，`routes/social/*`，`modules/friends/*`，`views/messages.ejs`，`views/notifications.ejs`，`views/favorites.ejs`，`views/followers.ejs` | 站内互动 |
| 个人中心 / 设置 / 上传 | `routes/profile.js`，`routes/profile/*`，`views/profile.ejs`，`views/public-profile.ejs`，`views/settings.ejs`，`utils/media.js` | 资料与上传 |
| 充值 / VIP / 兑换 / 购买 | `routes/commerce.js`，`routes/commerce/*`，`views/wallet.ejs`，`views/redeem.ejs`，`views/recharge-result.ejs`，`utils/commerce-core.js`，`utils/commerce-ops.js` | 支付与会员 |
| 后台管理 / 审核 / 公告 / 分类 / 用户 / 一体化 React 后台 | `routes/admin.js`，`routes/admin/*`，`routes/admin/admin-react.js`，`admin-react/src/*`，`admin-react/dist/app.js`，`modules/*`，`views/admin/*`，`views/admin-react.ejs` | 旧版 `/admin` + 一体化 `/admin/app`，覆盖审核、邀请码、原币、AI 模型等 |
| 初始化 / 数据库 | `routes/setup.js`，`scripts/setup-database.js`，`db/init.js`，`config/database.js`，`config/database.json` | 初始化与迁移 |
| 公共样式与前端脚本 | `public/css/style.css`，`public/js/*`，`public/images/*`，`public/uploads/*` | 静态资源与运行素材 |
