import React from "react";
import { Panel, Btn } from "../components/Button";
import Loader from "../components/Loader";
import { apiGet, apiPost } from "../shared/api_new";

export default function OriginalCoins() {
  var [msg, setMsg] = React.useState(null);
  var [userId, setUserId] = React.useState("");
  var [coinChange, setCoinChange] = React.useState("");
  var [description, setDescription] = React.useState("");
  var [logs, setLogs] = React.useState([]);
  var [loading, setLoading] = React.useState(false);
  var [acting, setActing] = React.useState(false);

  function adjust() {
    if (!userId || !coinChange || Number(coinChange) === 0) {
      return setMsg({ type: "error", text: "请填写用户 ID 和非零调整数量" });
    }
    setActing(true);
    apiPost("/api/admin/original-coins/adjust", {
      userId: Number(userId),
      coinChange: Number(coinChange),
      description: description
    }).then(function (d) {
      setMsg({ type: "success", text: d.message || "调整成功" });
      setCoinChange("");
      setDescription("");
      searchLogs();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(false); });
  }

  function searchLogs() {
    var uid = Number(userId);
    if (!uid) return setMsg({ type: "error", text: "请先填写用户 ID" });
    setLoading(true);
    apiGet("/api/admin/original-coins/logs?userId=" + uid).then(function (d) {
      setLogs(d.logs || []);
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setLoading(false); });
  }

  var inputStyle = { padding: "10px 12px", border: "1px solid #d7e0ef", borderRadius: 12, fontSize: 14, boxSizing: "border-box", width: "100%" };

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, { title: "原币管理", subtitle: "原币用于用户之间和站长换取资源，例如与站长换钱、换物等。" },
      React.createElement("div", { style: { display: "grid", gridTemplateColumns: "140px 140px 1fr auto auto", gap: 12, alignItems: "end" } },
        React.createElement("div", null,
          React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "用户 ID"),
          React.createElement("input", { type: "number", value: userId, onChange: function (e) { setUserId(e.target.value); }, style: inputStyle })
        ),
        React.createElement("div", null,
          React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "调整数量(可负)"),
          React.createElement("input", { type: "number", value: coinChange, onChange: function (e) { setCoinChange(e.target.value); }, style: inputStyle })
        ),
        React.createElement("div", null,
          React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "说明"),
          React.createElement("input", { value: description, onChange: function (e) { setDescription(e.target.value); }, placeholder: "管理员发放/扣除", style: inputStyle })
        ),
        React.createElement(Btn, { variant: "primary", onClick: adjust, disabled: acting }, acting ? "提交中..." : "调整原币"),
        React.createElement(Btn, { variant: "ghost", onClick: searchLogs }, "查看流水")
      )
    ),
    React.createElement(Panel, { title: "原币流水" },
      loading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
        React.createElement("table", null,
          React.createElement("thead", null, React.createElement("tr", null, ["时间", "变动", "余额", "动作", "说明"].map(function (h) {
            return React.createElement("th", { key: h }, h);
          }))),
          React.createElement("tbody", null, logs.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 5, style: { textAlign: "center", padding: 20 } }, "暂无流水，请输入用户 ID 后查询")) : logs.map(function (l, i) {
            return React.createElement("tr", { key: l.id || i },
              React.createElement("td", null, l.created_at ? new Date(l.created_at).toLocaleString("zh-CN") : "-"),
              React.createElement("td", { style: { color: Number(l.coin_change) >= 0 ? "#047857" : "#b91c1c", fontWeight: 700 } }, l.coin_change),
              React.createElement("td", null, l.balance_after != null ? l.balance_after : (l.balance || "-")),
              React.createElement("td", null, l.action || "-"),
              React.createElement("td", null, l.description || "-")
            );
          }))
        )
      )
    )
  );
}
