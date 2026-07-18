import React from 'react';
export function Btn({ variant, onClick, children, style, type }) {
  var c = 'btn';
  if (variant==='primary') c+=' btn-primary';
  else if (variant==='ghost') c+=' btn-ghost';
  else if (variant==='danger') c+=' btn-danger';
  else if (variant==='success') c+=' btn-success';
  else c+=' btn-ghost';
  return React.createElement('button',{className:c,onClick,type:type||'button',style},children);
}
export function Badge({type,children}){
  var c='badge';
  if(type==='ok') c+=' badge-ok';
  else if(type==='warn') c+=' badge-warn';
  else if(type==='danger') c+=' badge-danger';
  else if(type==='info') c+=' badge-info';
  return React.createElement('span',{className:c},children);
}
export function Panel({title,subtitle,children,actions,bodyStyle}){
  return React.createElement('div',{className:'panel'},
    React.createElement('div',{className:'panel-header'},
      React.createElement('div',null,
        React.createElement('h2',null,title),
        subtitle?React.createElement('div',{className:'muted'},subtitle):null
      ),
      actions?React.createElement('div',{style:{display:'flex',gap:10,flexWrap:'wrap'}},actions):null
    ),
    React.createElement('div',{className:'panel-body',style:bodyStyle||{}},children)
  );
}
