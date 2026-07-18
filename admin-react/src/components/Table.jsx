import React from 'react';
export default function Table({headers,rows,emptyText}){
  if(!rows||!rows.length) return React.createElement('div',{className:'empty'},emptyText||'暂无数据');
  return React.createElement('div',{className:'table-wrap'},
    React.createElement('table',null,
      React.createElement('thead',null,React.createElement('tr',null,headers.map(function(h,i){return React.createElement('th',{key:i},h);}))),
      React.createElement('tbody',null,rows.map(function(r,ri){
        return React.createElement('tr',{key:ri},r.cells.map(function(c,ci){
          return React.createElement('td',{key:ci,className:c.className||''},c.content);
        }));
      }))
    )
  );
}
