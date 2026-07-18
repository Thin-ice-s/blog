import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost } from "../shared/api_new";
import Loader from "../components/Loader";

export default function Promo(){
  var [promos,setPromos] = React.useState([]);
  var [loading,setLoading] = React.useState(true);
  var [msg,setMsg] = React.useState(null);
  var [filter,setFilter] = React.useState("");
  var [selected,setSelected] = React.useState(null);
  var [expReward,setExpReward] = React.useState(100);
  var [adminNote,setAdminNote] = React.useState("");

  function fetch(s){
    setLoading(true);
    var status = s !== undefined ? s : filter;
    apiGet("/api/admin/promo-requests"+(status?"?status="+status:"")).then(function(d){
      setPromos(d.requests||[]);
      if(selected){
        var match = (d.requests||[]).find(function(r){return r.id===selected.id;});
        setSelected(match||null);
      }
    }).catch(function(e){ setMsg({type:"error",text:e.message}); }).then(function(){ setLoading(false); });
  }
  React.useEffect(function(){ fetch(); }, [filter]);

  function doReview(action){
    if(!selected || !selected.id) return;
    if(action === "reject" && !adminNote.trim()) return setMsg({type:"error",text:"拒绝时必须填写备注"});
    var body = action==="approve" ? {expReward:Number(expReward),adminNote:adminNote} : {adminNote:adminNote};
    apiPost("/api/admin/promo-requests/"+selected.id+"/"+(action==="approve"?"approve":"reject"), body)
      .then(function(d){ setMsg({type:"success",text:d.message||"操作成功"}); fetch(); })
      .catch(function(e){ setMsg({type:"error",text:e.message}); });
  }

  var filtered = promos;

  return React.createElement("div",{style:{display:"grid",gap:18}},
    msg?React.createElement("div",{className:"alert alert-"+(msg.type==="success"?"success":"error")},msg.text):null,
    React.createElement(Panel,{title:"宣传奖励",subtitle:"审核和管理宣传奖励申请"},
      React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}},
        // Left: list
        React.createElement("div",null,
          React.createElement("div",{style:{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap"}},
            ["","pending","approved","rejected"].map(function(s){
              var label = s===""?"全部":s==="pending"?"待审核":s==="approved"?"已通过":"已拒绝";
              return React.createElement(Btn,{key:s,variant:filter===s?"primary":"ghost",onClick:function(){setFilter(s);setSelected(null);},style:{padding:"6px 12px",fontSize:12}},label);
            })
          ),
          loading?React.createElement(Loader,null):React.createElement("div",{style:{display:"grid",gap:6,maxHeight:500,overflow:"auto"}},
            filtered.length===0?React.createElement("div",{className:"empty"},"暂无申请"):filtered.map(function(p){
              var sc=p.status==="approved"?"badge-ok":p.status==="rejected"?"badge-danger":"badge-warn";
              var sl=p.status==="approved"?"已通过":p.status==="rejected"?"已拒绝":"待审核";
              return React.createElement("div",{key:p.id,style:{padding:"12px",border:"1px solid "+(selected&&selected.id===p.id?"#4f46e5":"#e5edf7"),borderRadius:12,cursor:"pointer",background:selected&&selected.id===p.id?"#eef2ff":"#fff"},onClick:function(){setSelected(p);setExpReward(p.exp_reward||100);setAdminNote("");}},
                React.createElement("div",{style:{display:"flex",justifyContent:"space-between",marginBottom:4}},
                  React.createElement("strong",null,p.nickname||p.username||"#"+p.user_id),
                  React.createElement(Badge,{type:p.status==="approved"?"ok":p.status==="rejected"?"danger":"warn"},sl)
                ),
                React.createElement("div",{style:{fontSize:12,color:"#64748b",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}},p.description||p.content||"-"),
                React.createElement("div",{style:{fontSize:11,color:"#94a3b8",marginTop:4}},p.created_at?new Date(p.created_at).toLocaleString("zh-CN"):"-")
              );
            })
          )
        ),
        // Right: detail
        React.createElement("div",null,
          selected?React.createElement("div",null,
            React.createElement("h4",{style:{margin:"0 0 12px",fontSize:16}},"申请详情"),
            React.createElement("div",{style:{padding:16,background:"#fafcff",border:"1px solid #e5edf7",borderRadius:16,marginBottom:12}},
              React.createElement("div",{style:{display:"grid",gap:8,fontSize:14}},
                React.createElement("div",null,React.createElement("strong",null,"用户: "),selected.nickname||selected.username||"#"+selected.user_id),
                React.createElement("div",null,React.createElement("strong",null,"邮箱: "),selected.email||"-"),
                React.createElement("div",null,React.createElement("strong",null,"内容: "),selected.description||selected.content||"-"),
                React.createElement("div",null,React.createElement("strong",null,"平台: "),selected.platforms||"-"),
                React.createElement("div",null,React.createElement("strong",null,"状态: "),selected.status==="approved"?"已通过":selected.status==="rejected"?"已拒绝":"待审核"),
                React.createElement("div",null,React.createElement("strong",null,"时间: "),selected.created_at?new Date(selected.created_at).toLocaleString("zh-CN"):"-"),
                selected.admin_note?React.createElement("div",null,React.createElement("strong",null,"管理员备注: "),selected.admin_note):null
              )
            ),
            selected.status==="pending"?React.createElement("div",null,
              React.createElement("div",{style:{padding:16,background:"#fafcff",border:"1px solid #e5edf7",borderRadius:16}},
                React.createElement("div",{style:{marginBottom:12}},
                  React.createElement("label",{style:{fontWeight:600,fontSize:14,display:"block",marginBottom:6}},"经验奖励"),
                  React.createElement("div",{style:{display:"flex",gap:6,flexWrap:"wrap"}},
                    React.createElement("input",{type:"number",min:1,value:expReward,onChange:function(e){setExpReward(e.target.value);},style:{flex:1,minWidth:80,padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14}}),
                    [25,50,75,100].map(function(v){
                      return React.createElement(Btn,{key:v,variant:"ghost",onClick:function(){setExpReward(v);},style:{padding:"6px 12px",fontSize:12}},String(v));
                    })
                  )
                ),
                React.createElement("div",{style:{marginBottom:12}},
                  React.createElement("label",{style:{fontWeight:600,fontSize:14,display:"block",marginBottom:6}},"审核备注"),
                  React.createElement("textarea",{value:adminNote,onChange:function(e){setAdminNote(e.target.value);},placeholder:"填写通过说明或拒绝原因",style:{width:"100%",minHeight:80,padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,resize:"vertical",boxSizing:"border-box",fontFamily:"inherit"}})
                ),
                React.createElement("div",{style:{display:"flex",gap:8}},
                  React.createElement(Btn,{variant:"success",onClick:function(){doReview("approve");}},"通过并发放"),
                  React.createElement(Btn,{variant:"danger",onClick:function(){doReview("reject");}},"拒绝申请")
                ),
                React.createElement("div",{style:{fontSize:12,color:"#94a3b8",marginTop:8}},"通过时必须发放大于 0 的积分；拒绝时必须填写原因。")
              )
            ):null
          ):React.createElement("div",{className:"empty",style:{padding:40}},"请选择一个申请查看详情")
        )
      )
    )
  );
}
