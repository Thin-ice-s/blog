import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost } from "../shared/api_new";
import Loader from "../components/Loader";

export default function Users(){
  var [users,setUsers] = React.useState([]);
  var [loading,setLoading] = React.useState(true);
  var [msg,setMsg] = React.useState(null);
  var [q,setQ] = React.useState("");
  var [idLookup,setIdLookup] = React.useState("");
  var [detail,setDetail] = React.useState(null);
  var [detailLoading,setDetailLoading] = React.useState(false);
  var [noticeContent,setNoticeContent] = React.useState("");
  var [newExp,setNewExp] = React.useState("");
  var [newBalance,setNewBalance] = React.useState("");
  var [newPassword,setNewPassword] = React.useState("");
  var [newSecQ,setNewSecQ] = React.useState("");
  var [newSecA,setNewSecA] = React.useState("");

  function fetchUsers(){
    setLoading(true);
    apiGet("/api/admin/users").then(function(d){
      setUsers(d.users || []);
    }).catch(function(e){
      var d = typeof window !== "undefined" ? window.__APP_DATA__ : null;
      if(d && d.users){ setUsers(d.users); }
      else { setMsg({type:"error",text:e.message}); }
    }).then(function(){ setLoading(false); });
  }
  React.useEffect(function(){ fetchUsers(); }, []);

  function showDetail(id){
    setDetailLoading(true);
    apiGet("/api/admin/users/"+id+"/detail").then(function(d){
      setDetail(d);
      setNoticeContent("");
      setNewExp("");
      setNewBalance("");
      setNewPassword("");
      setNewSecQ("");
      setNewSecA("");
    }).catch(function(e){ setMsg({type:"error",text:e.message}); }).then(function(){ setDetailLoading(false); });
  }

  function doPost(ep, body, cb){
    apiPost(ep, body||{}).then(function(d){
      setMsg({type:"success",text:d.message||"操作成功"});
      if(cb) cb();
    }).catch(function(e){ setMsg({type:"error",text:e.message}); });
  }

  function doAction(id,action,val){
    if(!window.confirm("确认执行此操作？")) return;
    var ep = "/api/admin/users/"+id;
    var body = val||{};
    if(action==="ban"){ doPost(ep+"/disable-login", body, function(){showDetail(id);}); }
    else if(action==="unban"){ doPost(ep+"/enable-login", body, function(){showDetail(id);}); }
    else if(action==="vip"){ doPost(ep+"/set-vip", {is_vip:true}, function(){showDetail(id);}); }
    else if(action==="unvip"){ doPost(ep+"/set-vip", {is_vip:false}, function(){showDetail(id);}); }
    else if(action==="points"){ doPost(ep+"/set-balance-points", {balance_points:val}, function(){showDetail(id);}); }
    else if(action==="setexp"){ doPost(ep+"/set-exp", {exp:val, reason:"管理员调整经验值"}, function(){showDetail(id);}); }
    else if(action==="notify"){ doPost(ep+"/notify", {content:noticeContent}, function(){showDetail(id);setNoticeContent("");}); }
    else if(action==="resetcred"){ doPost(ep+"/reset-credentials", {password:newPassword,securityQuestion:newSecQ,securityAnswer:newSecA}, function(){showDetail(id);}); }
    else if(action==="blackroom"){
      var duration = prompt("封禁时长（分钟，留空=永久）:")||"";
      var reason = prompt("封禁原因:")||"";
      fetch("/api/admin/ban-user/"+id, {method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify({duration,reason})}).then(function(r){return r.json();}).then(function(d){
        if(d.success){ setMsg({type:"success",text:d.message||"已封禁"}); showDetail(id); }
        else throw new Error(d.message||"操作失败");
      }).catch(function(e){ setMsg({type:"error",text:e.message}); });
    }
    else if(action==="unblackroom"){
      if(!window.confirm("确定解除该用户的小黑屋限制？")) return;
      fetch("/api/admin/unban-user/"+id, {method:"POST",headers:{"Content-Type":"application/json"},credentials:"include"}).then(function(r){return r.json();}).then(function(d){
        if(d.success){ setMsg({type:"success",text:d.message||"已解封"}); showDetail(id); }
        else throw new Error(d.message||"操作失败");
      }).catch(function(e){ setMsg({type:"error",text:e.message}); });
    }
    else if(action==="delete-user"){
      if(!window.confirm("确定彻底删除该用户？此操作会清理相关帖子、评论、消息和通知，无法恢复。")) return;
      fetch("/api/admin/users/"+id, {method:"DELETE",headers:{"Content-Type":"application/json"},credentials:"include"}).then(function(r){return r.json();}).then(function(d){
        if(d.success){ setMsg({type:"success",text:d.message||"已删除"}); setDetail(null); fetchUsers(); }
        else throw new Error(d.message||"操作失败");
      }).catch(function(e){ setMsg({type:"error",text:e.message}); });
    }
  }

  var filtered = users.filter(function(u){
    if(!q) return true;
    var kw=q.toLowerCase();
    return String(u.id).includes(kw)||String(u.username).toLowerCase().includes(kw)||String(u.nickname||"").toLowerCase().includes(kw)||String(u.email||"").toLowerCase().includes(kw);
  });

  var u = detail && detail.user ? detail.user : null;
  var stats = detail && detail.stats ? detail.stats : {};
  var banInfo = detail && detail.restriction && detail.restriction.activeBan ? detail.restriction.activeBan : null;
  var expLogs = detail && detail.expLogs ? detail.expLogs : [];
  var balanceLogs = detail && detail.balanceLogs ? detail.balanceLogs : [];

  function renderExpLogs(logs){
    if(!logs||!logs.length) return React.createElement("div",{style:{color:"#94a3b8",fontSize:13}},"暂无经验日志");
    return logs.map(function(l,i){
      return React.createElement("div",{key:i,style:{display:"flex",justifyContent:"space-between",padding:"6px 10px",background:"#fafcff",borderRadius:8,fontSize:12,marginBottom:4}},
        React.createElement("span",null,l.description||l.action||"-"),
        React.createElement("span",{style:{color:Number(l.exp_change)>0?"#047857":"#b91c1c",fontWeight:700}},l.exp_change)
      );
    });
  }

  function renderBalanceLogs(logs){
    if(!logs||!logs.length) return React.createElement("div",{style:{color:"#94a3b8",fontSize:13}},"暂无积分日志");
    return logs.map(function(l,i){
      return React.createElement("div",{key:i,style:{display:"flex",justifyContent:"space-between",padding:"6px 10px",background:"#fafcff",borderRadius:8,fontSize:12,marginBottom:4}},
        React.createElement("span",null,l.description||l.action||"-"),
        React.createElement("span",{style:{color:Number(l.point_change)>0?"#047857":"#b91c1c",fontWeight:700}},l.point_change)
      );
    });
  }

  function focusById(){
    var id = idLookup.trim();
    if(!id) return;
    showDetail(Number(id));
  }

  return React.createElement("div",{style:{display:"grid",gap:18}},
    msg?React.createElement("div",{className:"alert alert-"+(msg.type==="success"?"success":"error")},msg.text):null,
    React.createElement(Panel,{title:"用户管理",
      actions:detail?React.createElement(Btn,{variant:"ghost",onClick:function(){setDetail(null);}},"返回列表"):React.createElement(Btn,{variant:"primary",onClick:function(){fetchUsers();}},"刷新")
    },
      detail && u?React.createElement("div",null,
        detailLoading?React.createElement(Loader,null):React.createElement("div",null,

          // User info header
          React.createElement("div",{style:{display:"flex",gap:16,alignItems:"center",marginBottom:16,padding:16,background:"#fafcff",border:"1px solid #e5edf7",borderRadius:16}},
            React.createElement("div",{style:{width:48,height:48,borderRadius:999,background:"linear-gradient(135deg,#667eea,#4f46e5)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:18,flexShrink:0}},u.avatar?React.createElement("img",{src:u.avatar,style:{width:48,height:48,borderRadius:999,objectFit:"cover"}}):(u.nickname||u.username||"U").charAt(0).toUpperCase()),
            React.createElement("div",null,
              React.createElement("h3",{style:{margin:0,fontSize:18}},(u.nickname||u.username||"用户")+" ("+u.id+")"),
              React.createElement("div",{style:{fontSize:12,color:"#64748b",marginTop:2}},"@"+(u.username||"-")+" · "+(u.email||"-")+" · Lv."+(u.level||0))
            ),
            React.createElement("div",{style:{marginLeft:"auto",display:"flex",gap:6}},
              React.createElement(Badge,{type:u.status==="active"?"ok":u.status==="banned"?"danger":"warn"},u.status==="active"?"正常":u.status==="banned"?"小黑屋":"禁用登录"),
              u.is_vip?React.createElement(Badge,{type:"ok"},"VIP"):null
            )
          ),

          // Stats
          React.createElement("div",{style:{display:"flex",gap:12,marginBottom:12,flexWrap:"wrap"}},
            Object.entries({帖子:stats.posts||0,评论:stats.comments||0,关注者:stats.followers||0,关注中:stats.following||0}).map(function(kv){
              return React.createElement("div",{key:kv[0],style:{padding:"8px 16px",background:"#eef2ff",borderRadius:10,fontSize:13}},""+kv[0]+": "+kv[1]);
            }),
            React.createElement("div",{style:{padding:"8px 16px",background:"#fef2f2",borderRadius:10,fontSize:13}},"经验: "+(u.exp||0)),
            React.createElement("div",{style:{padding:"8px 16px",background:"#fef2f2",borderRadius:10,fontSize:13}},"充值积分: "+(u.balance_points||0))
          ),

          // Ban info
          banInfo?React.createElement("div",{style:{padding:"10px 16px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:12,marginBottom:12,fontSize:13}},
            React.createElement("strong",{style:{color:"#b91c1c"}},"小黑屋状态: "),
            "原因: "+(banInfo.reason||"-"),
            banInfo.expires_at?" · 到期: "+new Date(banInfo.expires_at).toLocaleString("zh-CN"):" · 永久"
          ):null,

          // Action buttons row 1 - status
          React.createElement("div",{style:{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}},
            React.createElement(Btn,{variant:"danger",onClick:function(){doAction(u.id,"blackroom");}},"小黑屋"),
            banInfo?React.createElement(Btn,{variant:"success",onClick:function(){doAction(u.id,"unblackroom");}},"解除小黑屋"):null,
            React.createElement(Btn,{variant:"danger",onClick:function(){doAction(u.id,"ban");}},"禁用登录"),
            React.createElement(Btn,{variant:"success",onClick:function(){doAction(u.id,"unban");}},"恢复登录")
          ),
          // Action buttons row 2 - VIP/points/exp
          React.createElement("div",{style:{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}},
            React.createElement(Btn,{variant:"primary",onClick:function(){doAction(u.id,"vip");}},"设为VIP"),
            u.is_vip?React.createElement(Btn,{variant:"ghost",onClick:function(){doAction(u.id,"unvip");}},"取消VIP"):null,
            React.createElement(Btn,{variant:"ghost",onClick:function(){var pts=prompt("余额积分数量(正=增加,负=扣除):");if(pts&&!isNaN(Number(pts)))doAction(u.id,"points",Number(pts));}},"调整积分"),
            React.createElement(Btn,{variant:"ghost",onClick:function(){var e=prompt("设置经验值(直接设置最终值):");if(e&&!isNaN(Number(e)))doAction(u.id,"setexp",Number(e));}},"设置经验")
          ),
          // Action buttons row 3 - notify/credentials/delete
          React.createElement("div",{style:{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}},
            React.createElement(Btn,{variant:"ghost",onClick:function(){var c=prompt("通知内容:");if(c){setNoticeContent(c);doAction(u.id,"notify");}}},"发送通知"),
            React.createElement(Btn,{variant:"ghost",onClick:function(){var p=prompt("新密码(至少6位):");if(p&&p.length>=6){setNewPassword(p);setNewSecQ(prompt("安全问题:")||"");setNewSecA(prompt("安全答案:")||"");doAction(u.id,"resetcred");}}},"重置凭据"),
            React.createElement(Btn,{variant:"danger",onClick:function(){doAction(u.id,"delete-user");}},"删除用户")
          ),

          // Exp & Balance logs
          React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}},
            React.createElement("div",{style:{padding:12,background:"#fafcff",border:"1px solid #e5edf7",borderRadius:12}},
              React.createElement("h4",{style:{margin:"0 0 8px",fontSize:14,color:"#334155"}},"经验日志"),
              renderExpLogs(expLogs)
            ),
            React.createElement("div",{style:{padding:12,background:"#fafcff",border:"1px solid #e5edf7",borderRadius:12}},
              React.createElement("h4",{style:{margin:"0 0 8px",fontSize:14,color:"#334155"}},"积分日志"),
              renderBalanceLogs(balanceLogs)
            )
          )
        )
      ):React.createElement("div",null,
        // Search bar
        React.createElement("div",{style:{display:"flex",gap:12,marginBottom:16,flexWrap:"wrap"}},
          React.createElement("input",{placeholder:"搜索用户名、昵称、邮箱或 ID",value:q,onChange:function(e){setQ(e.target.value);},style:{flex:1,minWidth:200,padding:"11px 12px",border:"1px solid #dbe3f2",borderRadius:12,font:"inherit"}}),
          React.createElement("input",{placeholder:"输入ID快速定位",value:idLookup,onChange:function(e){setIdLookup(e.target.value);},style:{width:160,padding:"11px 12px",border:"1px solid #dbe3f2",borderRadius:12,font:"inherit"}}),
          React.createElement(Btn,{variant:"primary",onClick:focusById},"定位")
        ),
        loading?React.createElement(Loader,null):React.createElement("div",{className:"table-wrap"},
          React.createElement("table",null,
            React.createElement("thead",null,React.createElement("tr",null,["ID","用户名","昵称","邮箱","角色","VIP","状态","操作"].map(function(h){return React.createElement("th",{key:h},h);}))),
            React.createElement("tbody",null,filtered.length===0?React.createElement("tr",null,React.createElement("td",{colSpan:8,style:{textAlign:"center",padding:20}},"暂无用户")):filtered.map(function(u){
              var roleLabel=u.role==="admin"?"管理员":u.role==="moderator"?"版主":"用户";
              var statusLabel=u.status==="active"?"正常":u.status==="banned"?"已封禁":"停用";
              var statusCls=u.status==="active"?"badge-ok":u.status==="banned"?"badge-danger":"badge-warn";
              return React.createElement("tr",{key:u.id},
                React.createElement("td",null,String(u.id)),
                React.createElement("td",{style:{fontWeight:600}},u.username),
                React.createElement("td",null,u.nickname||"-"),
                React.createElement("td",null,u.email||"-"),
                React.createElement("td",null,React.createElement("span",{className:"badge badge-info"},roleLabel)),
                React.createElement("td",null,u.is_vip?React.createElement(Badge,{type:"ok"},"VIP"):React.createElement(Badge,{type:"warn"},"普通")),
                React.createElement("td",null,React.createElement("span",{className:"badge "+statusCls},statusLabel)),
                React.createElement("td",null,React.createElement(Btn,{variant:"ghost",onClick:function(){showDetail(u.id);}},"详情"))
              );
            }))
          )
        )
      )
    )
  );
}
