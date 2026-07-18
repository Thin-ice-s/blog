import React from 'react';

export default function Sidebar({ menu, active, onNavigate }) {
  var keys = Object.keys(menu || {});
  return React.createElement('aside', { className: 'admin-sidebar' },
    React.createElement('h3', null, '一体化管理后台'),
    React.createElement('ul', { className: 'admin-sidebar-menu' },
      keys.map(function (k) {
        var item = menu[k];
        return React.createElement('li', { key: k },
          React.createElement('a', {
            href: '#/' + k,
            className: active === k ? 'active' : '',
            onClick: function (e) {
              e.preventDefault();
              onNavigate(k);
            }
          }, (item.icon ? item.icon + ' ' : '') + item.label)
        );
      }),
      React.createElement('li', { className: 'sidebar-divider' },
        React.createElement('hr', { style: { border: 'none', borderTop: '1px solid #e5e7eb', margin: '6px 0' } })
      ),
      React.createElement('li', { key: 'legacy' },
        React.createElement('a', { href: '/admin', style: { opacity: 0.85, fontSize: 13 } }, '📄 旧版后台')
      ),
      React.createElement('li', { key: 'home' },
        React.createElement('a', { href: '/' }, '🏠 返回首页')
      )
    )
  );
}
