import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost } from "../shared/api_new";

var PLACEMENT_DEFS = [
  {key:"home_left",label:"首页左侧广告位",desc:"首页左侧栏顶部广告卡片"},
  {key:"home_right",label:"首页右侧广告位",desc:"首页右侧栏顶部广告卡片"},
  {key:"hot_sidebar_top",label:"热榜侧栏广告位 A",desc:"热榜页侧栏第一个广告位"},
  {key:"hot_sidebar_bottom",label:"热榜侧栏广告位 B",desc:"热榜页侧栏第二个广告位"},
  {key:"categories_top",label:"分类页顶部广告位",desc:"分类页列表上方横幅广告"},
  {key:"categories_sidebar",label:"分类页侧栏广告位",desc:"分类页侧栏广告卡片"},
  {key:"post_sidebar_top",label:"帖子页侧栏广告位 A",desc:"帖子详情页侧栏第一个广告位"},
  {key:"post_sidebar_bottom",label:"帖子页侧栏广告位 B",desc:"帖子详情页侧栏第二个广告位"}
];

function defaultSlot(){
  return {enabled:false,mediaType:"image",image:"",video:"",url:"",title:""};
}

export default function Ads(){
  var [placements,setPlacements] = React.useState({});
  var [loading,setLoading] = React.useState(true);
  var [enabled,setEnabled] = React.useState(false);
  var [msg,setMsg] = React.useState(null);
  var [saving,setSaving] = React.useState(false);

  React.useEffect(function(){
    apiGet("/api/admin/ads").then(function(d){
      setEnabled(Boolean(d.adFeatureEnabled));
      var loaded = d.adPlacements || {};
      var merged = {};
      PLACEMENT_DEFS.forEach(function(def){
        var s = loaded[def.key] || {};
        merged[def.key] = {enabled:Boolean(s.enabled),mediaType:s.mediaType||"image",image:s.image||"",video:s.video||"",url:s.url||"",title:s.title||""};
      });
      setPlacements(merged);
    }).catch(function(e){ setMsg({type:"error",text:e.message}); }).then(function(){ setLoading(false); });
  }, []);

  function updateSlot(key, field, value){
    var p = Object.assign({}, placements);
    p[key] = Object.assign({}, p[key]||defaultSlot(), {[field]: value});
    setPlacements(p);
  }

  function saveAdSettings(){
    setSaving(true);
    apiPost("/api/admin/ads",{adFeatureEnabled:enabled,adPlacements:placements}).then(function(d){
      setMsg({type:"success",text:d.message||"保存成功"});
    }).catch(function(e){ setMsg({type:"error",text:e.message}); }).then(function(){ setSaving(false); });
  }

  return React.createElement("div",{style:{display:"grid",gap:18}},
    msg?React.createElement("div",{className:"alert alert-"+(msg.type==="success"?"success":"error")},msg.text):null,
    React.createElement(Panel,{title:"广告位管理",subtitle:"管理全站广告位的配置",
      actions:React.createElement(Btn,{variant:"primary",onClick:saveAdSettings,disabled:saving},saving?"保存中...":"保存设置")
    },
      React.createElement("div",{style:{marginBottom:16,display:"flex",gap:12,alignItems:"center",padding:"12px 16px",background:"#fafcff",border:"1px solid #e5edf7",borderRadius:12}},
        React.createElement("label",{style:{fontWeight:600}},"广告总开关"),
        React.createElement("select",{value:enabled?"true":"false",onChange:function(e){setEnabled(e.target.value==="true");},style:{padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14}},
          React.createElement("option",{value:"true"},"开启"),
          React.createElement("option",{value:"false"},"关闭")
        )
      ),
      loading?React.createElement("div",{className:"empty"},"加载中..."):Object.keys(placements).length===0?React.createElement("div",{className:"empty"},"暂无广告位配置"):PLACEMENT_DEFS.map(function(def){
        var p = placements[def.key] || defaultSlot();
        return React.createElement("div",{key:def.key,style:{marginBottom:12,padding:16,border:"1px solid #e5edf7",borderRadius:16,background:"#fafcff"}},
          React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}},
            React.createElement("div",null,
              React.createElement("h4",{style:{margin:0,fontSize:15,fontWeight:700}},def.label),
              React.createElement("div",{style:{fontSize:12,color:"#64748b",marginTop:2}},def.desc)
            ),
            React.createElement(Badge,{type:p.enabled?"ok":"warn"},p.enabled?"启用":"停用")
          ),
          React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}},
            React.createElement("div",null,
              React.createElement("label",{style:{fontSize:12,fontWeight:600,display:"block",marginBottom:4}},"媒体类型"),
              React.createElement("select",{value:p.mediaType,onChange:function(e){updateSlot(def.key,"mediaType",e.target.value);},style:{width:"100%",padding:"8px 10px",border:"1px solid #d7e0ef",borderRadius:10,fontSize:13}},
                React.createElement("option",{value:"image"},"图片"),
                React.createElement("option",{value:"video"},"视频")
              )
            ),
            React.createElement("div",null,
              React.createElement("label",{style:{fontSize:12,fontWeight:600,display:"block",marginBottom:4}},"标题"),
              React.createElement("input",{value:p.title||"",onChange:function(e){updateSlot(def.key,"title",e.target.value);},placeholder:"广告标题",style:{width:"100%",padding:"8px 10px",border:"1px solid #d7e0ef",borderRadius:10,fontSize:13,boxSizing:"border-box"}})
            ),
            React.createElement("div",{style:{gridColumn:"1/-1"}},
              React.createElement("label",{style:{fontSize:12,fontWeight:600,display:"block",marginBottom:4}},"媒体地址"+(p.mediaType==="video"?"（视频 URL）":"（图片 URL）")),
              React.createElement("input",{value:p.mediaType==="video"?p.video:p.image,onChange:function(e){updateSlot(def.key,p.mediaType==="video"?"video":"image",e.target.value);},placeholder:"https://...",style:{width:"100%",padding:"8px 10px",border:"1px solid #d7e0ef",borderRadius:10,fontSize:13,boxSizing:"border-box"}})
            ),
            React.createElement("div",{style:{gridColumn:"1/-1"}},
              React.createElement("label",{style:{fontSize:12,fontWeight:600,display:"block",marginBottom:4}},"跳转链接"),
              React.createElement("input",{value:p.url||"",onChange:function(e){updateSlot(def.key,"url",e.target.value);},placeholder:"点击广告后的落地页",style:{width:"100%",padding:"8px 10px",border:"1px solid #d7e0ef",borderRadius:10,fontSize:13,boxSizing:"border-box"}})
            ),
            React.createElement("div",null,
              React.createElement("label",{style:{fontSize:12,fontWeight:600,display:"block",marginBottom:4}},"状态"),
              React.createElement("select",{value:p.enabled?"true":"false",onChange:function(e){updateSlot(def.key,"enabled",e.target.value==="true");},style:{width:"100%",padding:"8px 10px",border:"1px solid #d7e0ef",borderRadius:10,fontSize:13}},
                React.createElement("option",{value:"true"},"启用"),
                React.createElement("option",{value:"false"},"停用")
              )
            ),
            // Preview
            React.createElement("div",{style:{gridColumn:"1/-1",marginTop:4,padding:"10px 14px",background:"#fff",border:"1px dashed #dbe3f2",borderRadius:10,fontSize:12}},
              p.enabled?React.createElement("div",null,
                p.title?React.createElement("div",{style:{fontWeight:600,fontSize:13}},p.title):null,
                (p.image||p.video)?React.createElement("div",{style:{color:"#64748b",marginTop:4}},"媒体: "+(p.image||p.video).substring(0,50)+(p.image?.length>50||p.video?.length>50?"...":"")+((p.mediaType==="video"?" [视频]":" [图片]"))):React.createElement("div",{style:{color:"#94a3b8"}},"无媒体"),
                p.url?React.createElement("div",{style:{color:"#4f46e5",marginTop:2}},"→ "+p.url):null
              ):React.createElement("div",{style:{color:"#94a3b8"}},"此广告位已停用")
            )
          )
        );
      })
    )
  );
}
