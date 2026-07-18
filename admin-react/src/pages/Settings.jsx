import React from "react";
import { Panel, Btn } from "../components/Button";
import Loader from "../components/Loader";
import { apiGet, apiPost } from "../shared/api_new";

function Loading() { return React.createElement("div",{style:{padding:40,textAlign:"center",color:"#64748b",fontSize:16}},"加载设置中..."); }

function Section({title,children,actions,help}){
  return React.createElement("div",{style:{marginBottom:24,paddingBottom:24,borderBottom:"1px solid #eef2f7"}},
    React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12,marginBottom:18}},
      React.createElement("h3",{style:{margin:0,fontSize:18,color:"#0f172a"}},title),
      help?React.createElement("div",{style:{fontSize:12,color:"#94a3b8",marginTop:4}},help):null,
      actions||null
    ),
    children
  );
}

function Field({label,help,children}){
  return React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:8,marginBottom:16}},
    React.createElement("label",{style:{fontWeight:600,color:"#334155",fontSize:14}},label),
    children,
    help?React.createElement("div",{style:{fontSize:12,color:"#94a3b8",lineHeight:1.5}},help):null
  );
}

function Input(props){
  var base={width:"100%",padding:"12px 14px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,color:"#0f172a",background:"#fff",boxSizing:"border-box"};
  if(props.style) Object.assign(base,props.style);
  var rest=Object.assign({},props);
  delete rest.style;
  return React.createElement("input",Object.assign({},rest,{style:base}));
}

function Select({options,value,onChange,style}){
  var base={width:"100%",padding:"12px 14px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,color:"#0f172a",background:"#fff"};
  if(style) Object.assign(base,style);
  return React.createElement("select",{value:value,onChange:onChange,style:base},
    options.map(function(o){
      return React.createElement("option",{key:o.value,value:o.value},o.label);
    })
  );
}

function TextArea(props){
  var base={width:"100%",minHeight:100,padding:"12px 14px",border:"1px solid #d7e0ef",borderRadius:12,fontSize:14,color:"#0f172a",background:"#fff",resize:"vertical",fontFamily:"inherit",boxSizing:"border-box"};
  if(props.style) Object.assign(base,props.style);
  var rest=Object.assign({},props);
  delete rest.style;
  return React.createElement("textarea",Object.assign({},rest,{style:base}));
}

function deepGet(obj,path,def){
  if(!obj) return def;
  var parts=path.split(".");
  for(var i=0;i<parts.length;i++){ if(obj[parts[i]]===undefined) return def; obj=obj[parts[i]]; }
  return obj!==undefined&&obj!==null?obj:def;
}

function deepSet(obj,path,val){
  var parts=path.split(".");
  for(var i=0;i<parts.length-1;i++){
    if(!obj[parts[i]]||typeof obj[parts[i]]!=="object") obj[parts[i]]={};
    obj=obj[parts[i]];
  }
  obj[parts[parts.length-1]]=val;
}

export default function Settings(){
  var [data, setData] = React.useState(null);
  var [loading, setLoading] = React.useState(true);
  var [saving, setSaving] = React.useState(false);
  var [msg, setMsg] = React.useState(null);
  var [testEmail, setTestEmail] = React.useState({email:"",result:null});

  React.useEffect(function(){
    apiGet("/api/admin/settings").then(function(d){
      setData(d.settings||{});
    }).catch(function(e){
      setMsg({type:"error",text:"加载设置失败: "+e.message});
    }).then(function(){ setLoading(false); });
  }, []);

  function getVal(path,def){ return deepGet(data,path,def); }
  function setVal(path,val){
    var d=Object.assign({},data);
    deepSet(d,path,val);
    setData(d);
  }

  function saveSettings(){
    setSaving(true);
    setMsg(null);
    var d = Object.assign({},data);
    // convert friendLinks textarea -> array
    if(d._friendLinksText !== undefined){
      d.site = d.site || {};
      d.site.friendLinks = d._friendLinksText.split("\n").filter(Boolean).map(function(line){
        var parts=line.split("|");
        return {name:parts[0]||"",url:parts[1]||""};
      });
    }
    apiPost("/api/admin/settings", d).then(function(d2){
      setMsg({type:"success",text:d2.message||"设置已保存"});
      if(d2.settings) setData(d2.settings);
    }).catch(function(e){
      setMsg({type:"error",text:"保存失败: "+e.message});
    }).then(function(){ setSaving(false); });
  }

  function doTestEmail(){
    if(!testEmail.email) return setMsg({type:"error",text:"请输入测试邮箱地址"});
    setTestEmail(Object.assign({},testEmail,{result:{type:"info",text:"发送中..."}}));
    apiPost("/api/admin/test-email",{to:testEmail.email}).then(function(d){
      setTestEmail(Object.assign({},testEmail,{result:{type:"success",text:d.message||"测试邮件发送成功"}}));
    }).catch(function(e){
      setTestEmail(Object.assign({},testEmail,{result:{type:"error",text:"发送失败: "+e.message}}));
    });
  }

  if(loading) return React.createElement(Panel,{title:"系统设置"},React.createElement(Loading,null));

  // Convert friendLinks array -> text for textarea
  var friendLinksArr = getVal("site.friendLinks",[]);
  if(!Array.isArray(friendLinksArr)) friendLinksArr = [];
  var friendLinksText = friendLinksArr.map(function(f){ return (f.name||"")+"|"+(f.url||""); }).join("\n");

  return React.createElement("div",{style:{display:"grid",gap:18}},
    msg?React.createElement("div",{className:"alert alert-"+(msg.type==="success"?"success":"error"),style:{marginBottom:0}},msg.text):null,
    testEmail.result?React.createElement("div",{className:"alert alert-"+testEmail.result.type,style:{marginBottom:0}},testEmail.result.text):null,
    React.createElement(Panel,{title:"系统设置",subtitle:"管理邮件、站点基础信息、审核、积分与 VIP 规则",
      actions:React.createElement(Btn,{variant:"primary",onClick:saveSettings,disabled:saving},saving?"保存中...":"保存设置")
    },
      React.createElement("div",{style:{display:"grid",gap:4}},

        // === 站点设置 ===
        // === 站点设置 ===
        React.createElement(Section,{title:"站点设置"},
          React.createElement(Field,{label:"站点名称"},
            React.createElement(Input,{placeholder:"论坛社区",value:getVal("site.name",""),onChange:function(e){setVal("site.name",e.target.value);}})
          ),
          React.createElement(Field,{label:"站点简介"},
            React.createElement(Input,{placeholder:"一句话介绍你的站点",value:getVal("site.desc",""),onChange:function(e){setVal("site.desc",e.target.value);}})
          ),
          React.createElement(Field,{label:"站点官网地址"},
            React.createElement(Input,{placeholder:"https://your-domain.com",value:getVal("site.publicUrl",""),onChange:function(e){setVal("site.publicUrl",e.target.value);}})
          ),
          React.createElement(Field,{label:"站点 Logo URL"},
            React.createElement(Input,{placeholder:"Logo 图片地址",value:getVal("site.logo",""),onChange:function(e){setVal("site.logo",e.target.value);}})
          ),
          React.createElement(Field,{label:"每页条数"},
            React.createElement(Input,{type:"number",placeholder:"20",value:getVal("site.pageSize","20"),onChange:function(e){setVal("site.pageSize",e.target.value);}})
          ),
          React.createElement(Field,{label:"允许编辑时长（天）",help:"超过此天数后用户无法编辑已发布内容。0 表示不限制。"},
            React.createElement(Input,{type:"number",placeholder:"5",value:getVal("site.editWindowDays","5"),onChange:function(e){setVal("site.editWindowDays",e.target.value);}})
          ),
          React.createElement(Field,{label:"版权信息"},
            React.createElement(Input,{placeholder:"© 2026 论坛社区",value:getVal("site.copyright",""),onChange:function(e){setVal("site.copyright",e.target.value);}})
          ),
          React.createElement(Field,{label:"备案号"},
            React.createElement(Input,{placeholder:"京ICP备xxxxxxxx号",value:getVal("site.filingNumber",""),onChange:function(e){setVal("site.filingNumber",e.target.value);}})
          ),
          React.createElement(Field,{label:"备案主体名称"},
            React.createElement(Input,{placeholder:"备案主体名称",value:getVal("site.filingName",""),onChange:function(e){setVal("site.filingName",e.target.value);}})
          ),
          React.createElement(Field,{label:"备案跳转地址"},
            React.createElement(Input,{placeholder:"https://beian.miit.gov.cn/",value:getVal("site.filingUrl",""),onChange:function(e){setVal("site.filingUrl",e.target.value);}})
          ),
          React.createElement(Field,{label:"备案证书编号"},
            React.createElement(Input,{placeholder:"可选",value:getVal("site.filingCert",""),onChange:function(e){setVal("site.filingCert",e.target.value);}})
          )
        ),

        // === 邮件服务 ===
        React.createElement(Section,{title:"邮件服务",
          actions:React.createElement("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}},
            React.createElement(Input,{placeholder:"输入测试邮箱",value:testEmail.email,onChange:function(e){setTestEmail(Object.assign({},testEmail,{email:e.target.value}));},style:{width:200,padding:"8px 12px",fontSize:13}}),
            React.createElement(Btn,{variant:"primary",onClick:doTestEmail},"发送测试邮件")
          )
        },
          React.createElement(Field,{label:"邮件服务商"},
            React.createElement(Select,{options:[{value:"",label:"请选择"},{value:"qq",label:"QQ 邮箱"},{value:"gmail",label:"Gmail"},{value:"163",label:"163 邮箱"},{value:"custom",label:"自定义 SMTP"}],value:getVal("mail.provider",""),onChange:function(e){setVal("mail.provider",e.target.value);}})
          ),
          React.createElement(Field,{label:"发件邮箱"},
            React.createElement(Input,{type:"email",placeholder:"admin@example.com",value:getVal("mail.from",""),onChange:function(e){setVal("mail.from",e.target.value);}})
          ),
          React.createElement(Field,{label:"邮箱密码 / 授权码",help:"如果是 QQ 邮箱，通常填写授权码。"},
            React.createElement(Input,{type:"password",placeholder:"邮箱授权码或密码",value:getVal("mail.password",""),onChange:function(e){setVal("mail.password",e.target.value);}})
          ),
          React.createElement(Field,{label:"SMTP 主机"},
            React.createElement(Input,{placeholder:"smtp.qq.com",value:getVal("mail.smtpHost","smtp.qq.com"),onChange:function(e){setVal("mail.smtpHost",e.target.value);}})
          ),
          React.createElement(Field,{label:"SMTP 端口"},
            React.createElement(Input,{type:"number",placeholder:"465",value:getVal("mail.smtpPort","465"),onChange:function(e){setVal("mail.smtpPort",e.target.value);}})
          )
        ),

        // === 验证码设置 ===
        React.createElement(Section,{title:"验证码设置"},
          React.createElement(Field,{label:"验证码有效期（秒）",help:"例如 300 表示 5 分钟。"},
            React.createElement(Input,{type:"number",placeholder:"300",value:getVal("verificationCode.expireSeconds","300"),onChange:function(e){setVal("verificationCode.expireSeconds",e.target.value);}})
          ),
          React.createElement(Field,{label:"验证码长度"},
            React.createElement(Input,{type:"number",placeholder:"6",min:4,max:8,value:getVal("verificationCode.length","6"),onChange:function(e){setVal("verificationCode.length",e.target.value);}})
          ),
          React.createElement(Field,{label:"是否开启邮箱验证"},
            React.createElement(Select,{options:[{value:"1",label:"开启"},{value:"0",label:"关闭"}],value:String(getVal("verificationCode.emailVerify","1")),onChange:function(e){setVal("verificationCode.emailVerify",e.target.value);}})
          )
        ),

        // === 注册设置 ===
        React.createElement(Section,{title:"注册设置"},
          React.createElement(Field,{label:"是否开启邀请码",help:"开启后，新用户必须填写邀请码才能完成注册。"},
            React.createElement(Select,{options:[{value:"0",label:"关闭"},{value:"1",label:"开启"}],value:String(getVal("registration.inviteRequired","0")),onChange:function(e){setVal("registration.inviteRequired",e.target.value);}})
          ),
          React.createElement(Field,{label:"邀请码",help:"建议设置为不易猜测的字符串，留空时无法开启邀请码注册。"},
            React.createElement(Input,{placeholder:"请输入邀请码",value:getVal("registration.inviteCode",""),onChange:function(e){setVal("registration.inviteCode",e.target.value);}})
          )
        ),

        // === 内容审核 ===
        React.createElement(Section,{title:"AI 内容审核"},
          React.createElement(Field,{label:"AI 审核总开关"},
            React.createElement(Select,{options:[{value:"true",label:"开启"},{value:"false",label:"关闭"}],value:String(getVal("moderation.aiEnabled","false")),onChange:function(e){setVal("moderation.aiEnabled",e.target.value==="true");}})
          ),
          React.createElement(Field,{label:"默认协议"},
            React.createElement(Select,{options:[{value:"deepseek",label:"DeepSeek（默认）"},{value:"thirdparty",label:"第三方 API"}],value:getVal("moderation.primaryProvider","deepseek"),onChange:function(e){setVal("moderation.primaryProvider",e.target.value);}})
          ),
          React.createElement(Field,{label:"DeepSeek API Key"},
            React.createElement(Input,{type:"password",placeholder:"sk-...",value:getVal("moderation.deepseek.apiKey",""),onChange:function(e){setVal("moderation.deepseek.apiKey",e.target.value);}})
          ),
          React.createElement(Field,{label:"DeepSeek Base URL"},
            React.createElement(Input,{placeholder:"https://api.deepseek.com",value:getVal("moderation.deepseek.baseUrl",""),onChange:function(e){setVal("moderation.deepseek.baseUrl",e.target.value);}})
          ),
          React.createElement(Field,{label:"DeepSeek 模型"},
            React.createElement(Input,{placeholder:"deepseek-chat",value:getVal("moderation.deepseek.model",""),onChange:function(e){setVal("moderation.deepseek.model",e.target.value);}})
          ),
          React.createElement(Field,{label:"第三方 API Key"},
            React.createElement(Input,{type:"password",placeholder:"API Key",value:getVal("moderation.thirdparty.apiKey",""),onChange:function(e){setVal("moderation.thirdparty.apiKey",e.target.value);}})
          ),
          React.createElement(Field,{label:"第三方 Base URL"},
            React.createElement(Input,{placeholder:"https://example.com/v1",value:getVal("moderation.thirdparty.baseUrl",""),onChange:function(e){setVal("moderation.thirdparty.baseUrl",e.target.value);}})
          ),
          React.createElement(Field,{label:"自动通过阈值",help:"AI 审核分数低于此值自动通过。"},
            React.createElement(Input,{type:"number",min:0,max:100,placeholder:"0",value:getVal("moderation.autoApproveThreshold","0"),onChange:function(e){setVal("moderation.autoApproveThreshold",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"拒绝阈值",help:"AI 审核分数高于此值自动拒绝。"},
            React.createElement(Input,{type:"number",min:0,max:100,placeholder:"85",value:getVal("moderation.rejectThreshold","85"),onChange:function(e){setVal("moderation.rejectThreshold",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"待审阈值",help:"AI 审核分数在此值与拒绝阈值之间进入待审队列。"},
            React.createElement(Input,{type:"number",min:0,max:100,placeholder:"45",value:getVal("moderation.pendingThreshold","45"),onChange:function(e){setVal("moderation.pendingThreshold",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"请求超时（毫秒）"},
            React.createElement(Input,{type:"number",min:3000,step:1000,placeholder:"12000",value:getVal("moderation.timeoutMs","12000"),onChange:function(e){setVal("moderation.timeoutMs",Number(e.target.value));}})
          )
        ),

        // === 积分与 VIP ===
        React.createElement(Section,{title:"积分与 VIP"},
          React.createElement(Field,{label:"充值功能"},
            React.createElement(Select,{options:[{value:"true",label:"开启"},{value:"false",label:"关闭"}],value:String(getVal("commerce.rechargeEnabled","true")),onChange:function(e){setVal("commerce.rechargeEnabled",e.target.value==="true");}})
          ),
          React.createElement(Field,{label:"每元兑换积分",help:"例如 10 表示充值 1 元可得 10 积分。"},
            React.createElement(Input,{type:"number",min:1,placeholder:"10",value:getVal("commerce.pointsPerYuan","10"),onChange:function(e){setVal("commerce.pointsPerYuan",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"最低充值金额（元）"},
            React.createElement(Input,{type:"number",min:0.01,step:0.01,placeholder:"1",value:getVal("commerce.rechargeMinAmountYuan","1"),onChange:function(e){setVal("commerce.rechargeMinAmountYuan",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"VIP 月费（元）"},
            React.createElement(Input,{type:"number",min:0,step:0.01,placeholder:"5",value:getVal("commerce.vipMonthlyPriceYuan","5"),onChange:function(e){setVal("commerce.vipMonthlyPriceYuan",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"支持的 VIP 套餐月份",help:"多个值用英文逗号分隔。"},
            React.createElement(Input,{placeholder:"1,3,6,12",value:getVal("commerce.vipPackageMonths","1,3,6,12"),onChange:function(e){setVal("commerce.vipPackageMonths",e.target.value);}})
          ),
          React.createElement(Field,{label:"VIP 套餐折扣说明"},
            React.createElement(TextArea,{placeholder:"例如：3 个月 9 折，6 个月 8 折",value:getVal("commerce.vipPackageDiscount",""),onChange:function(e){setVal("commerce.vipPackageDiscount",e.target.value);}})
          ),
          React.createElement(Field,{label:"购买说明"},
            React.createElement(TextArea,{placeholder:"写给用户看的购买提示",value:getVal("commerce.purchaseNotice",""),onChange:function(e){setVal("commerce.purchaseNotice",e.target.value);}})
          ),
          React.createElement(Field,{label:"充值说明"},
            React.createElement(TextArea,{placeholder:"写给用户看的充值提示",value:getVal("commerce.rechargeNotice",""),onChange:function(e){setVal("commerce.rechargeNotice",e.target.value);}})
          ),
          React.createElement(Field,{label:"经验奖励 - 发帖",help:"用户发帖获得的经验值。"},
            React.createElement(Input,{type:"number",min:0,placeholder:"10",value:getVal("commerce.expRewards.create_post","10"),onChange:function(e){setVal("commerce.expRewards.create_post",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"经验奖励 - 评论"},
            React.createElement(Input,{type:"number",min:0,placeholder:"3",value:getVal("commerce.expRewards.create_comment","3"),onChange:function(e){setVal("commerce.expRewards.create_comment",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"经验奖励 - 每日登录"},
            React.createElement(Input,{type:"number",min:0,placeholder:"2",value:getVal("commerce.expRewards.daily_login","2"),onChange:function(e){setVal("commerce.expRewards.daily_login",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"经验奖励 - 被点赞"},
            React.createElement(Input,{type:"number",min:0,placeholder:"1",value:getVal("commerce.expRewards.post_liked","1"),onChange:function(e){setVal("commerce.expRewards.post_liked",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"经验日限 - 发帖",help:"每日最多通过发帖获得经验的次数。"},
            React.createElement(Input,{type:"number",min:0,placeholder:"5",value:getVal("commerce.expDailyLimits.create_post","5"),onChange:function(e){setVal("commerce.expDailyLimits.create_post",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"经验日限 - 评论"},
            React.createElement(Input,{type:"number",min:0,placeholder:"10",value:getVal("commerce.expDailyLimits.create_comment","10"),onChange:function(e){setVal("commerce.expDailyLimits.create_comment",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"经验日限 - 登录"},
            React.createElement(Input,{type:"number",min:0,placeholder:"1",value:getVal("commerce.expDailyLimits.daily_login","1"),onChange:function(e){setVal("commerce.expDailyLimits.daily_login",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"经验日限 - 被赞"},
            React.createElement(Input,{type:"number",min:0,placeholder:"20",value:getVal("commerce.expDailyLimits.post_liked","20"),onChange:function(e){setVal("commerce.expDailyLimits.post_liked",Number(e.target.value));}})
          ),
          React.createElement(Field,{label:"原币名称",help:"原币是用户之间和站长换取资源的货币。"},
            React.createElement(Input,{placeholder:"原币",value:getVal("commerce.originalCoinName","原币"),onChange:function(e){setVal("commerce.originalCoinName",e.target.value);}})
          )
        ),

        // === 支付网关 ===
        React.createElement(Section,{title:"支付网关"},
          React.createElement("div",{style:{marginBottom:16,fontSize:13,color:"#64748b"}},"配置微信、支付宝、虎皮椒等支付渠道"),
          React.createElement(Field,{label:"微信支付 - 开启"},
            React.createElement(Select,{options:[{value:"true",label:"开启"},{value:"false",label:"关闭"}],value:String(getVal("commerce.wechat.enabled","false")),onChange:function(e){setVal("commerce.wechat.enabled",e.target.value==="true");}})
          ),
          React.createElement(Field,{label:"微信商户号"},
            React.createElement(Input,{placeholder:"商户号 / AppID",value:getVal("commerce.wechat.merchantId",""),onChange:function(e){setVal("commerce.wechat.merchantId",e.target.value);}})
          ),
          React.createElement(Field,{label:"微信收款二维码 URL"},
            React.createElement(Input,{placeholder:"二维码图片地址",value:getVal("commerce.wechat.qrCode",""),onChange:function(e){setVal("commerce.wechat.qrCode",e.target.value);}})
          ),
          React.createElement(Field,{label:"微信备注说明"},
            React.createElement(Input,{placeholder:"支付备注",value:getVal("commerce.wechat.note",""),onChange:function(e){setVal("commerce.wechat.note",e.target.value);}})
          ),
          React.createElement(Field,{label:"支付宝 - 开启"},
            React.createElement(Select,{options:[{value:"true",label:"开启"},{value:"false",label:"关闭"}],value:String(getVal("commerce.alipay.enabled","false")),onChange:function(e){setVal("commerce.alipay.enabled",e.target.value==="true");}})
          ),
          React.createElement(Field,{label:"支付宝 AppId"},
            React.createElement(Input,{placeholder:"支付宝 AppId",value:getVal("commerce.alipay.appId",""),onChange:function(e){setVal("commerce.alipay.appId",e.target.value);}})
          ),
          React.createElement(Field,{label:"支付宝商户名"},
            React.createElement(Input,{placeholder:"商户名称",value:getVal("commerce.alipay.merchantName",""),onChange:function(e){setVal("commerce.alipay.merchantName",e.target.value);}})
          ),
          React.createElement(Field,{label:"支付宝私钥"},
            React.createElement(TextArea,{placeholder:"支付宝私钥 PEM",style:{minHeight:80},value:getVal("commerce.alipay.privateKey",""),onChange:function(e){setVal("commerce.alipay.privateKey",e.target.value);}})
          ),
          React.createElement(Field,{label:"支付宝公钥"},
            React.createElement(TextArea,{placeholder:"支付宝公钥 PEM",style:{minHeight:80},value:getVal("commerce.alipay.alipayPublicKey",""),onChange:function(e){setVal("commerce.alipay.alipayPublicKey",e.target.value);}})
          ),
          React.createElement(Field,{label:"支付宝网关 URL"},
            React.createElement(Input,{placeholder:"https://openapi.alipay.com/gateway.do",value:getVal("commerce.alipay.gatewayUrl",""),onChange:function(e){setVal("commerce.alipay.gatewayUrl",e.target.value);}})
          ),
          React.createElement(Field,{label:"支付宝收款二维码"},
            React.createElement(Input,{placeholder:"二维码 URL",value:getVal("commerce.alipay.qrCode",""),onChange:function(e){setVal("commerce.alipay.qrCode",e.target.value);}})
          ),
          React.createElement(Field,{label:"支付宝备注说明"},
            React.createElement(Input,{placeholder:"支付备注",value:getVal("commerce.alipay.note",""),onChange:function(e){setVal("commerce.alipay.note",e.target.value);}})
          ),
          React.createElement(Field,{label:"虎皮椒支付 - 开启"},
            React.createElement(Select,{options:[{value:"true",label:"开启"},{value:"false",label:"关闭"}],value:String(getVal("commerce.hupijiao.enabled","false")),onChange:function(e){setVal("commerce.hupijiao.enabled",e.target.value==="true");}})
          ),
          React.createElement(Field,{label:"虎皮椒 AppID"},
            React.createElement(Input,{placeholder:"虎皮椒 AppID",value:getVal("commerce.hupijiao.appId",""),onChange:function(e){setVal("commerce.hupijiao.appId",e.target.value);}})
          ),
          React.createElement(Field,{label:"虎皮椒 AppSecret"},
            React.createElement(Input,{type:"password",placeholder:"虎皮椒 AppSecret",value:getVal("commerce.hupijiao.appSecret",""),onChange:function(e){setVal("commerce.hupijiao.appSecret",e.target.value);}})
          ),
          React.createElement(Field,{label:"虎皮椒附加参数",help:"默认 forum_recharge"},
            React.createElement(Input,{placeholder:"forum_recharge",value:getVal("commerce.hupijiao.attach",""),onChange:function(e){setVal("commerce.hupijiao.attach",e.target.value);}})
          )
        ),

        // === 邮件模板 ===
        React.createElement(Section,{title:"邮件模板"},
          React.createElement("div",{style:{marginBottom:16,fontSize:13,color:"#64748b"}},"配置系统发送邮件的标题和内容模板"),
          React.createElement(Field,{label:"验证码邮件 - 标题"},
            React.createElement(Input,{placeholder:"您的验证码",value:getVal("mailTemplates.verificationCode.subject",""),onChange:function(e){setVal("mailTemplates.verificationCode.subject",e.target.value);}})
          ),
          React.createElement(Field,{label:"验证码邮件 - 内容",help:"可使用 {{code}} 占位符"},
            React.createElement(TextArea,{style:{minHeight:100},placeholder:"您的验证码是：{{code}}，有效期5分钟。",value:getVal("mailTemplates.verificationCode.body",""),onChange:function(e){setVal("mailTemplates.verificationCode.body",e.target.value);}})
          ),
          React.createElement(Field,{label:"通知邮件 - 标题"},
            React.createElement(Input,{placeholder:"论坛通知",value:getVal("mailTemplates.notification.subject",""),onChange:function(e){setVal("mailTemplates.notification.subject",e.target.value);}})
          ),
          React.createElement(Field,{label:"通知邮件 - 内容",help:"可使用 {{content}} 占位符"},
            React.createElement(TextArea,{style:{minHeight:100},placeholder:"{{content}}",value:getVal("mailTemplates.notification.body",""),onChange:function(e){setVal("mailTemplates.notification.body",e.target.value);}})
          )
        ),

        // === 友情链接 ===
        React.createElement(Section,{title:"友情链接",help:"每行一个，格式：名称|URL"},
          React.createElement(Field,{label:"链接列表"},
            React.createElement(TextArea,{style:{minHeight:120},placeholder:"名称1|https://example.com\n名称2|https://example2.com",value:friendLinksText,onChange:function(e){setData(Object.assign({},data,{_friendLinksText:e.target.value}));}})
          )
        )
      )
    )
  );
}
