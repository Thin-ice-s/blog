import React from 'react';
export default function StatGrid({items}){
  return React.createElement('div',{className:'stats-grid'},
    items.map(function(item,i){
      return React.createElement('div',{className:'stat-card',key:i},
        React.createElement('div',{className:'label'},item.label),
        React.createElement('div',{className:'value'},String(item.value))
      );
    })
  );
}
