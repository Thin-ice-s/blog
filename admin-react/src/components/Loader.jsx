import React from 'react';
export default function Loader(){
  return React.createElement('div',{className:'admin-loading'},
    React.createElement('div',{className:'spinner'}),
    React.createElement('p',null,'加载中...')
  );
}
export function ErrorBlock({message,onRetry}){
  return React.createElement('div',{className:'admin-error'},
    React.createElement('h2',null,'加载失败'),
    React.createElement('p',null,message),
    onRetry?React.createElement('button',{className:'btn btn-primary',onClick:onRetry},'重试'):null
  );
}
