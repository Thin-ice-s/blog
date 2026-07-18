import React from 'react';
import Sidebar from './Sidebar';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Posts from './pages/Posts';
import Categories from './pages/Categories';
import Promo from './pages/Promo';
import Bans from './pages/Bans';
import RedeemCodes from './pages/RedeemCodes';
import Ads from './pages/Ads';
import Payments from './pages/Payments';
import Settings from './pages/Settings';
import Moderation from './pages/Moderation';
import InviteCodes from './pages/InviteCodes';
import OriginalCoins from './pages/OriginalCoins';
import Announcements from './pages/Announcements';
import Help from './pages/Help';
import Permissions from './pages/Permissions';
import Rewards from './pages/Rewards';

var PAGE_DEFS = [
  { key: 'dashboard', label: '仪表盘', icon: '📊', Comp: Dashboard },
  { key: 'users', label: '用户管理', icon: '👥', Comp: Users },
  { key: 'posts', label: '帖子管理', icon: '📝', Comp: Posts },
  { key: 'categories', label: '板块管理', icon: '📚', Comp: Categories },
  { key: 'moderation', label: '内容审核', icon: '🛡️', Comp: Moderation },
  { key: 'promo', label: '宣传奖励', icon: '🎁', Comp: Promo },
  { key: 'bans', label: '封禁管理', icon: '🔨', Comp: Bans },
  { key: 'redeemCodes', label: '兑换码', icon: '🎟️', Comp: RedeemCodes },
  { key: 'inviteCodes', label: '邀请码', icon: '📨', Comp: InviteCodes },
  { key: 'originalCoins', label: '原币管理', icon: '🪙', Comp: OriginalCoins },
  { key: 'ads', label: '广告位管理', icon: '📣', Comp: Ads },
  { key: 'payments', label: '支付订单', icon: '💳', Comp: Payments },
  { key: 'announcements', label: '公告管理', icon: '📰', Comp: Announcements },
  { key: 'help', label: '帮助管理', icon: '❓', Comp: Help },
  { key: 'permissions', label: '权限管理', icon: '🔐', Comp: Permissions },
  { key: 'rewards', label: '全服奖励', icon: '🏅', Comp: Rewards },
  { key: 'settings', label: '系统设置', icon: '⚙️', Comp: Settings }
];

function pageIndexFromHash() {
  var hash = (typeof location !== 'undefined' && location.hash ? location.hash.replace(/^#\/?/, '') : '') || 'dashboard';
  var idx = PAGE_DEFS.findIndex(function (p) { return p.key === hash; });
  return idx >= 0 ? idx : 0;
}

export default function AdminApp() {
  var [page, setPage] = React.useState(pageIndexFromHash);

  React.useEffect(function () {
    function onHash() { setPage(pageIndexFromHash()); }
    window.addEventListener('hashchange', onHash);
    return function () { window.removeEventListener('hashchange', onHash); };
  }, []);

  function navigate(i) {
    setPage(i);
    if (typeof history !== 'undefined') {
      history.replaceState(null, '', '#/' + PAGE_DEFS[i].key);
    }
  }

  var Comp = PAGE_DEFS[page].Comp;
  var menu = {};
  PAGE_DEFS.forEach(function (p) {
    menu[p.key] = { label: p.label, icon: p.icon };
  });

  return React.createElement('div', { className: 'admin-shell' },
    React.createElement(Sidebar, {
      menu: menu,
      active: PAGE_DEFS[page].key,
      onNavigate: function (keyOrIndex) {
        if (typeof keyOrIndex === 'number') navigate(keyOrIndex);
        else {
          var idx = PAGE_DEFS.findIndex(function (p) { return p.key === keyOrIndex; });
          if (idx >= 0) navigate(idx);
        }
      }
    }),
    React.createElement('main', { className: 'admin-main' },
      React.createElement(Comp, { key: PAGE_DEFS[page].key })
    )
  );
}
