import React from "react";
import { Panel, Btn } from "../components/Button";
import Loader from "../components/Loader";
import { apiGet, apiPost } from "../shared/api_new";

export default function Rewards() {
  var [data, setData] = React.useState({ totalUsers: 0, recentRewards: [] });
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [globalExp, setGlobalExp] = React.useState(10);
  var [globalReason, setGlobalReason] = React.useState("");
  var [singleUserId, setSingleUserId] = React.useState("");
  var [singleExp, setSingleExp] = React.useState(50);
  var [singleReason, setSingleReason] = React.useState("");
  var [acting, setActing] = React.useState(null);

  function fetchData() {
    setLoading(true);
    apiGet("/api/admin/rewards").then(function (d) {
      setData({ totalUsers: d.totalUsers || 0, recentRewards: d.recentRewards || [] });
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchData(); }, []);

  function sendGlobal() {
    if (!globalReason.trim()) return setMsg({ type: "error", text: "请填写奖励原因" });
    if (!window.confirm("确认向全服 " + data.totalUsers + " 位用户发放 " + globalExp + " 经验？")) return;
    setActing("global");
    apiPost("/api/admin/rewards/global", { expAmount: Number(globalExp), reason: globalReason }).then(function (d) {
      setMsg({ type: "success", text: d.message || "发放成功" });
      setGlobalReason("");
      fetchData();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(null); });
  }

  function sendSingle() {
    if (!singleUserId) return setMsg({ type: "error", text: "请填写用户 ID" });
    if (!singleReason.trim()) return setMsg({ type: "error", text: "请填写奖励原因" });
    setActing("single");
    apiPost("/api/admin/rewards/single", { userId: Number(singleUserId), expAmount: Number(singleExp), reason: singleReason }).then(function (d) {
      setMsg({ type: "success", text: d.message || "发放成功" });
      setSingleReason("");
      fetchData();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(null); });
  }

  var inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid #d7e0ef", borderRadius: 12, fontSize: 14, boxSizing: "border-box" };

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, { title: "全服奖励", subtitle: "当前活跃用户约 " + data.totalUsers + " 人" },
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "140px 1fr auto", gap: 12, alignItems: "end" } },
        React.createElement("div", null,
          React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "经验值"),
          React.createElement("input", { type: "number", min: 1, value: globalExp, onChange: function (e) { setGlobalExp(e.target.value); }, style: inputStyle })
        ),
        React.createElement("div", null,
          React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "原因"),
          React.createElement("input", { value: globalReason, onChange: function (e) { setGlobalReason(e.target.value); }, placeholder: "例如：节日活动奖励", style: inputStyle })
        ),
        React.createElement(Btn, { variant: "primary", onClick: sendGlobal, disabled: acting === "global" }, acting === "global" ? "发放中..." : "发放全服奖励")
      )
    ),
    React.createElement(Panel, { title: "单用户奖励" },
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "120px 120px 1fr auto", gap: 12, alignItems: "end" } },
        React.createElement("div", null,
          React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "用户 ID"),
          React.createElement("input", { type: "number", value: singleUserId, onChange: function (e) { setSingleUserId(e.target.value); }, placeholder: "输入用户 ID", style: inputStyle })
        ),
        React.createElement("div", null,
          React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "经验值"),
          React.createElement("input", { type: "number", min: 1, value: singleExp, onChange: function (e) { setSingleExp(e.target.value); }, style: inputStyle })
        ),
        React.createElement("div", null,
          React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "原因"),
          React.createElement("input", { value: singleReason, onChange: function (e) { setSingleReason(e.target.value); }, style: inputStyle })
        ),
        React.createElement(Btn, { variant: "primary", onClick: sendSingle, disabled: acting === "single" }, acting === "single" ? "发放中..." : "发放")
      )
    ),
    React.createElement(Panel, { title: "最近奖励记录" },
      loading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
        React.createElement("table", null,
          React.createElement("thead", null, React.createElement("tr", null, ["时间", "内容"].map(function (h) { return React.createElement("th", { key: h }, h); }))),
          React.createElement("tbody", null, (data.recentRewards || []).length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 2, style: { textAlign: "center", padding: 20 } }, "暂无奖励记录")) : data.recentRewards.map(function (r, i) {
            return React.createElement("tr", { key: r.id || i },
              React.createElement("td", null, r.created_at ? new Date(r.created_at).toLocaleString("zh-CN") : "-"),
              React.createElement("td", null, r.content || "-")
            );
          }))
        )
      )
    )
  );
}
