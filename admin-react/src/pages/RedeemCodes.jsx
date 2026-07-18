import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost } from "../shared/api_new";
import Loader from "../components/Loader";

export default function RedeemCodes(){
  var [codes,setCodes] = React.useState([]);
  var [loading,setLoading] = React.useState(true);
  var [msg,setMsg] = React.useState(null);
  var [showGenForm,setShowGenForm] = React.useState(false);
  var [genForm,setGenForm] = React.useState({rewardType:"points",rewardValue:10,maxUses:1,maxPerUser:1,count:1});
  var [showGiftForm,setShowGiftForm] = React.useState(false);
  var [giftCodeId,setGiftCodeId] = React.useState("");
  var [userSearch,setUserSearch] = React.useState("");
  var [suggestions,setSuggestions] = React.useState([]);
  var [recipients,setRecipients] = React.useState([]);
  var searchTimer = React.useRef(null);

  function fetch(){
    setLoading(true);
    apiGet("/api/admin/redeem-codes").then(function(d){
      setCodes(d.codes||[]);
    }).catch(function(e){ setMsg({type:"error",text:e.message}); }).then(function(){ setLoading(false); });
  }
  React.useEffect(function(){ fetch(); }, []);

  function generate(){
    apiPost("/api/admin/redeem-codes", {count:Number(genForm.count)||1,rewardType:genForm.rewardType,rewardValue:Number(genForm.rewardValue),maxUses:Number(genForm.maxUses),maxPerUser:Number(genForm.maxPerUser)||1}).then(function(d){
      setMsg({type:"success",text:d.message||"\u751f\u6210\u6210\u529f"});
      setShowGenForm(false);
      fetch();
    }).catch(function(e){ setMsg({type:"error",text:e.message}); });
  }

  function toggle(id){
    apiPost("/api/admin/redeem-codes/"+id+"/toggle",{}).then(function(){
      setMsg({type:"success",text:"\u72b6\u6001\u5df2\u5207\u6362"});
      fetch();
    }).catch(function(e){ setMsg({type:"error",text:e.message}); });
  }

  function searchUsers(q){
    setUserSearch(q);
    clearTimeout(searchTimer.current);
    if(!q.trim()){ setSuggestions([]); return; }
    searchTimer.current = setTimeout(function(){
      apiGet("/api/users/suggest?q="+encodeURIComponent(q)).then(function(d){
        setSuggestions(d.users||[]);
      }).catch(function(){ setSuggestions([]); });
    }, 250);
  }

  function addRecipient(user){
    if(recipients.some(function(r){return r.id===user.id;})) return;
    setRecipients([].concat(recipients,[user]));
    setUserSearch("");
    setSuggestions([]);
  }

  function removeRecipient(id){
    setRecipients(recipients.filter(function(r){return r.id!==id;}));
  }

  function giveCodes(){
    if(!giftCodeId || recipients.length===0) return setMsg({type:"error",text:"\u8bf7\u9009\u62e9\u5151\u6362\u7801\u548c\u6dfb\u52a0\u7528\u6237"});
    if(!window.confirm("\u786e\u8ba4\u5c06\u6240\u9009\u5151\u6362\u7801\u53d1\u653e\u7ed9 "+recipients.length+" \u4f4d\u7528\u6237\uff1f")) return;
    apiPost("/api/admin/redeem-codes/give", {codeId:Number(giftCodeId), userIds:recipients.map(function(r){return r.id;})}).then(function(d){
      setMsg({type:"success",text:d.message||"\u53d1\u653e\u6210\u529f"});
      setRecipients([]);
      setGiftCodeId("");
      setShowGiftForm(false);
      fetch();
    }).catch(function(e){ setMsg({type:"error",text:e.message}); });
  }

  return React.createElement("div",{style:{display:"grid",gap:18}},
    msg?React.createElement("div",{className:"alert alert-"+(msg.type==="success"?"success":"error")},msg.text):null,
    React.createElement(Panel,{title:"\u5151\u6362\u7801\u7ba1\u7406",subtitle:"\u751f\u6210\u3001\u7ba1\u7406\u548c\u53d1\u653e\u5151\u6362\u7801",
      actions:React.createElement("div",{style:{display:"flex",gap:8}},
        React.createElement(Btn,{variant:"primary",onClick:function(){setShowGenForm(!showGenForm);setShowGiftForm(false);}},showGenForm?"\u53d6\u6d88":"\u751f\u6210\u5151\u6362\u7801"),
        React.createElement(Btn,{variant:"ghost",onClick:function(){setShowGiftForm(!showGiftForm);setShowGenForm(false);}},showGiftForm?"\u53d6\u6d88":"\u53d1\u653e\u5151\u6362\u7801")
      )
    },
      // Generate form
      showGenForm?React.createElement("div",{style:{marginBottom:16,padding:16,border:"1px solid #e5edf7",borderRadius:16,background:"#fafcff"}},
        React.createElement("h4",{style:{margin:"0 0 12px"}},"\u751f\u6210\u65b0\u5151\u6362\u7801"),
        React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}},
          React.createElement("div",null,
            React.createElement("label",{style:{fontWeight:600,fontSize:13,display:"block",marginBottom:4}},"\u5956\u52b1\u7c7b\u578b"),
            React.createElement("select",{value:genForm.rewardType,onChange:function(e){setGenForm(Object.assign({},genForm,{rewardType:e.target.value}));},style:{width:"100%",padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,boxSizing:"border-box"}},
              React.createElement("option",{value:"points"},"\u79ef\u5206"),
              React.createElement("option",{value:"vip"},"VIP"),
              React.createElement("option",{value:"exp"},"\u7ecf\u9a8c\u503c")
            )
          ),
          React.createElement("div",null,
            React.createElement("label",{style:{fontWeight:600,fontSize:13,display:"block",marginBottom:4}},"\u5956\u52b1\u503c"),
            React.createElement("input",{type:"number",min:1,placeholder:"10",value:genForm.rewardValue,onChange:function(e){setGenForm(Object.assign({},genForm,{rewardValue:e.target.value}));},style:{width:"100%",padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,boxSizing:"border-box"}})
          ),
          React.createElement("div",null,
            React.createElement("label",{style:{fontWeight:600,fontSize:13,display:"block",marginBottom:4}},"\u6700\u5927\u4f7f\u7528\u6b21\u6570"),
            React.createElement("input",{type:"number",min:1,placeholder:"1",value:genForm.maxUses,onChange:function(e){setGenForm(Object.assign({},genForm,{maxUses:e.target.value}));},style:{width:"100%",padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,boxSizing:"border-box"}})
          ),
          React.createElement("div",null,
            React.createElement("label",{style:{fontWeight:600,fontSize:13,display:"block",marginBottom:4}},"\u6bcf\u4eba\u9650\u5236"),
            React.createElement("input",{type:"number",min:1,placeholder:"1",value:genForm.maxPerUser,onChange:function(e){setGenForm(Object.assign({},genForm,{maxPerUser:e.target.value}));},style:{width:"100%",padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,boxSizing:"border-box"}})
          ),
          React.createElement("div",null,
            React.createElement("label",{style:{fontWeight:600,fontSize:13,display:"block",marginBottom:4}},"\u751f\u6210\u6570\u91cf"),
            React.createElement("input",{type:"number",min:1,max:100,placeholder:"1",value:genForm.count,onChange:function(e){setGenForm(Object.assign({},genForm,{count:e.target.value}));},style:{width:"100%",padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,boxSizing:"border-box"}})
          )
        ),
        React.createElement(Btn,{variant:"primary",onClick:generate,style:{marginTop:12}},"\u786e\u8ba4\u751f\u6210")
      ):null,

      // Gift form
      showGiftForm?React.createElement("div",{style:{marginBottom:16,padding:16,border:"1px solid #e5edf7",borderRadius:16,background:"#fafcff"}},
        React.createElement("h4",{style:{margin:"0 0 12px"}},"\u53d1\u653e\u5151\u6362\u7801"),
        React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}},
          React.createElement("div",null,
            React.createElement("label",{style:{fontWeight:600,fontSize:13,display:"block",marginBottom:4}},"\u9009\u62e9\u5151\u6362\u7801"),
            React.createElement("select",{value:giftCodeId,onChange:function(e){setGiftCodeId(e.target.value);},style:{width:"100%",padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,boxSizing:"border-box"}},
              React.createElement("option",{value:""},"-- \u8bf7\u9009\u62e9 --"),
              codes.map(function(c){
                return React.createElement("option",{key:c.id,value:String(c.id)},c.code+" ("+(c.reward_type||"exp")+" "+(c.reward_value||c.rewardValue||"")+")");
              })
            )
          ),
          React.createElement("div",null,
            React.createElement("label",{style:{fontWeight:600,fontSize:13,display:"block",marginBottom:4}},"\u641c\u7d22\u7528\u6237"),
            React.createElement("input",{placeholder:"\u8f93\u5165\u7528\u6237\u540d/\u6635\u79f0/\u90ae\u7bb1",value:userSearch,onChange:function(e){searchUsers(e.target.value);},style:{width:"100%",padding:"10px 12px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,boxSizing:"border-box"}})
          )
        ),
        // Suggestions
        suggestions.length>0?React.createElement("div",{style:{marginBottom:12,border:"1px solid #e5edf7",borderRadius:12,overflow:"hidden"}},
          suggestions.map(function(u){
            return React.createElement("div",{key:u.id,style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",borderBottom:"1px solid #e5edf7",cursor:"pointer"},onClick:function(){addRecipient(u);}},
              React.createElement("div",null,
                React.createElement("div",{style:{fontWeight:600,fontSize:13}},u.nickname||u.username||"\u7528\u6237"),
                React.createElement("div",{style:{fontSize:11,color:"#94a3b8"}},"ID: "+u.id+" @@"+(u.username||"-")+" "+(u.email||""))
              ),
              React.createElement(Btn,{variant:"ghost",style:{padding:"4px 10px",fontSize:12}},"\u6dfb\u52a0")
            );
          })
        ):null,
        // Recipients
        recipients.length>0?React.createElement("div",{style:{marginBottom:12,padding:12,background:"#eef2ff",borderRadius:12}},
          React.createElement("div",{style:{fontWeight:600,fontSize:13,marginBottom:8}},"\u5df2\u9009\u7528\u6237 ("+recipients.length+" \u4eba)"),
          recipients.map(function(r){
            return React.createElement("div",{key:r.id,style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 8px",marginBottom:4,background:"#fff",borderRadius:8,fontSize:13}},
              React.createElement("span",null,r.nickname||r.username||"#"+r.id),
              React.createElement("span",{style:{color:"#b91c1c",cursor:"pointer"},onClick:function(){removeRecipient(r.id);}},"\u79fb\u9664")
            );
          })
        ):null,
        React.createElement(Btn,{variant:"primary",onClick:giveCodes,disabled:!giftCodeId||recipients.length===0},"\u53d1\u653e\u5151\u6362\u7801")
      ):null,

      loading?React.createElement(Loader,null):React.createElement("div",{className:"table-wrap"},
        React.createElement("table",null,
          React.createElement("thead",null,React.createElement("tr",null,["\u5151\u6362\u7801","\u5956\u52b1\u7c7b\u578b","\u5956\u52b1\u503c","\u5df2\u7528/\u4e0a\u9650","\u72b6\u6001","\u64cd\u4f5c"].map(function(h){return React.createElement("th",{key:h},h);}))),
          React.createElement("tbody",null,codes.length===0?React.createElement("tr",null,React.createElement("td",{colSpan:6,style:{textAlign:"center",padding:20}},"\u6682\u65e0\u5151\u6362\u7801")):codes.map(function(c){
            var rt={points:"\u79ef\u5206",vip:"VIP",exp:"\u7ecf\u9a8c\u503c"};
            return React.createElement("tr",{key:c.id},
              React.createElement("td",{className:"mono",style:{fontWeight:700}},c.code||"-"),
              React.createElement("td",null,rt[c.reward_type]||c.rewardType||"-"),
              React.createElement("td",null,String(c.reward_value||c.rewardValue||"-")),
              React.createElement("td",null,(c.use_count||c.used_count||0)+"/"+(c.max_uses||"\u221e")),
              React.createElement("td",null,String(c.max_per_user||c.maxPerUser||1)),
              React.createElement("td",null,React.createElement(Badge,{type:c.is_active?"ok":"warn"},c.is_active?"\u542f\u7528":"\u505c\u7528")),
              React.createElement("td",null,React.createElement(Btn,{variant:"ghost",onClick:function(){toggle(c.id);}},c.is_active?"\u505c\u7528":"\u542f\u7528"))
            );
          }))
        )
      )
    )
  );
}
