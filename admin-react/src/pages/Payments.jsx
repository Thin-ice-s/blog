import React from "react";
import { Panel, Btn } from "../components/Button";
import StatGrid from "../components/StatGrid";
import { apiGet } from "../shared/api_new";
import Loader from "../components/Loader";

export default function Payments(){
  var [payments,setPayments] = React.useState(null);
  var [loading,setLoading] = React.useState(true);
  var [q,setQ] = React.useState("");
  var [statusFilter,setStatus] = React.useState("");
  var [methodFilter,setMethod] = React.useState("");
  var [anomalyFilter,setAnomaly] = React.useState("");
  var [page,setPage] = React.useState(1);
  var [pageSize,setPageSize] = React.useState(20);

  function fetchData(p){
    setLoading(true);
    var params = "?page="+(p||page)+"&pageSize="+pageSize;
    if(q) params+="&q="+encodeURIComponent(q);
    if(statusFilter) params+="&status="+statusFilter;
    if(methodFilter) params+="&paymentMethod="+methodFilter;
    if(anomalyFilter) params+="&anomaly="+anomalyFilter;
    apiGet("/api/admin/payments/orders"+params).then(function(d){
      setPayments(d);
    }).catch(function(e){ console.error(e); }).then(function(){ setLoading(false); });
  }

  React.useEffect(function(){ fetchData(1); },[q,statusFilter,methodFilter,anomalyFilter,pageSize]);

  var orders = payments ? (payments.orders||[]) : [];
  var summary = payments ? (payments.summary||{}) : {};
  var total = payments ? (payments.total||0) : 0;
  var totalPages = payments ? Math.ceil(total / (payments.pageSize||pageSize)) : 0;

  function badgeClass(status){
    if(status==="paid") return "badge-ok";
    if(status==="pending") return "badge-warn";
    return "badge-danger";
  }
  function statusLabel(status){
    return status==="paid"?"\u5df2\u652f\u4ed8":status==="pending"?"\u5f85\u652f\u4ed8":status==="cancelled"?"\u5df2\u53d6\u6d88":"\u5df2\u9000\u6b3e";
  }

  var summaryItems = [
    {label:"\u603b\u8ba2\u5355\u6570",value:summary.totalOrders||0},
    {label:"\u5df2\u652f\u4ed8",value:summary.paidOrders||0},
    {label:"\u5f85\u652f\u4ed8",value:summary.pendingOrders||0},
    {label:"\u652f\u4ed8\u91d1\u989d",value:(summary.paidAmountYuan||0).toFixed(2)+"\u5143"},
    {label:"\u652f\u4ed8\u5b9d\u8ba2\u5355",value:summary.alipayOrders||0},
    {label:"\u7f3a\u4ea4\u6613\u53f7",value:summary.alipayMissingTradeNo||0}
  ];

  return React.createElement("div",{style:{display:"grid",gap:18}},
    React.createElement(Panel,{title:"\u7edf\u8ba1\u6570\u636e"},React.createElement(StatGrid,{items:summaryItems})),
    React.createElement(Panel,{title:"\u652f\u4ed8\u8ba2\u5355",subtitle:"\u5145\u503c\u8ba2\u5355\u67e5\u8be2\u3001\u5f02\u5e38\u8ba2\u5355\u548c\u7f3a\u5931\u4ea4\u6613\u53f7\u8ffd\u8e2a",
      actions:React.createElement(Btn,{variant:"primary",onClick:function(){fetchData(1);}},"\u5237\u65b0")
    },
      React.createElement("div",{style:{display:"flex",gap:12,marginBottom:16,flexWrap:"wrap"}},
        React.createElement("input",{placeholder:"\u8ba2\u5355\u53f7/\u4ea4\u6613\u53f7/\u7528\u6237",value:q,onChange:function(e){setQ(e.target.value);setPage(1);},style:{padding:"11px 12px",border:"1px solid #dbe3f2",borderRadius:12,flex:2,minWidth:180,font:"inherit"}}),
        React.createElement("select",{value:statusFilter,onChange:function(e){setStatus(e.target.value);setPage(1);},style:{padding:"11px 12px",border:"1px solid #dbe3f2",borderRadius:12,font:"inherit",flex:1,minWidth:100}},
          React.createElement("option",{value:""},"\u5168\u90e8\u72b6\u6001"),
          React.createElement("option",{value:"pending"},"\u5f85\u652f\u4ed8"),
          React.createElement("option",{value:"paid"},"\u5df2\u652f\u4ed8"),
          React.createElement("option",{value:"cancelled"},"\u5df2\u53d6\u6d88"),
          React.createElement("option",{value:"refunded"},"\u5df2\u9000\u6b3e")
        ),
        React.createElement("select",{value:methodFilter,onChange:function(e){setMethod(e.target.value);setPage(1);},style:{padding:"11px 12px",border:"1px solid #dbe3f2",borderRadius:12,font:"inherit",flex:1,minWidth:100}},
          React.createElement("option",{value:""},"\u5168\u90e8\u65b9\u5f0f"),
          React.createElement("option",{value:"alipay"},"\u652f\u4ed8\u5b9d"),
          React.createElement("option",{value:"manual"},"\u624b\u52a8"),
          React.createElement("option",{value:"points"},"\u79ef\u5206")
        ),
        React.createElement("select",{value:anomalyFilter,onChange:function(e){setAnomaly(e.target.value);setPage(1);},style:{padding:"11px 12px",border:"1px solid #dbe3f2",borderRadius:12,font:"inherit",flex:1,minWidth:120}},
          React.createElement("option",{value:""},"\u5168\u90e8\u8ba2\u5355"),
          React.createElement("option",{value:"pending"},"\u5f85\u652f\u4ed8"),
          React.createElement("option",{value:"alipay_pending"},"\u652f\u4ed8\u5b9d\u5f85\u652f\u4ed8"),
          React.createElement("option",{value:"missing_trade_no"},"\u5df2\u652f\u4ed8\u7f3a\u4ea4\u6613\u53f7")
        ),
        React.createElement("select",{value:String(pageSize),onChange:function(e){setPageSize(Number(e.target.value));setPage(1);},style:{padding:"11px 12px",border:"1px solid #dbe3f2",borderRadius:12,font:"inherit"}},
          React.createElement("option",{value:"20"},"20 \u6761/\u9875"),
          React.createElement("option",{value:"50"},"50 \u6761/\u9875"),
          React.createElement("option",{value:"100"},"100 \u6761/\u9875")
        )
      ),
      loading?React.createElement(Loader,null):React.createElement("div",{className:"table-wrap"},
        React.createElement("table",null,
          React.createElement("thead",null,React.createElement("tr",null,["\u8ba2\u5355\u53f7","\u7528\u6237","\u91d1\u989d","\u65b9\u5f0f","\u72b6\u6001","\u4ea4\u6613\u53f7","\u65f6\u95f4"].map(function(h){return React.createElement("th",{key:h},h);}))),
          React.createElement("tbody",null,orders.length===0?React.createElement("tr",null,React.createElement("td",{colSpan:7,style:{textAlign:"center",padding:20}},"\u6ca1\u6709\u5339\u914d\u7684\u8ba2\u5355")):orders.map(function(o){
            return React.createElement("tr",{key:o.orderNo||o.id},
              React.createElement("td",{className:"mono",style:{fontSize:12}},o.orderNo||"-"),
              React.createElement("td",null,o.nickname||o.username||"#"+o.userId),
              React.createElement("td",null,(o.amountYuan||0).toFixed(2)+" \u5143"),
              React.createElement("td",null,React.createElement("span",{className:"badge "+(o.paymentMethod==="alipay"?"badge-ok":o.paymentMethod==="manual"?"badge-warn":"badge-danger")},o.paymentMethod||"-")),
              React.createElement("td",null,React.createElement("span",{className:"badge "+badgeClass(o.status)},statusLabel(o.status))),
              React.createElement("td",{className:"mono",style:{fontSize:12}},o.tradeNo||React.createElement("span",{style:{color:"#94a3b8"}},"-")),
              React.createElement("td",{style:{fontSize:12}},o.created_at?new Date(o.created_at).toLocaleString("zh-CN"):"-")
            );
          }))
        )
      ),
      totalPages>1?React.createElement("div",{style:{display:"flex",justifyContent:"center",gap:8,marginTop:16,alignItems:"center",flexWrap:"wrap"}},
        React.createElement("span",{style:{fontSize:13,color:"#64748b"}},"\u7b2c "+page+" \u9875\uff0c\u5171 "+total+" \u6761"),
        Array.from({length:Math.min(totalPages,10)},function(_,i){
          var p=i+1;
          return React.createElement(Btn,{key:p,variant:p===page?"primary":"ghost",onClick:function(){setPage(p);fetchData(p);},style:{padding:"6px 12px",fontSize:12}},String(p));
        })
      ):null
    )
  );
}
