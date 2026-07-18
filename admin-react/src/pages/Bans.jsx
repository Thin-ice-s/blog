import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost } from "../shared/api_new";
import Loader from "../components/Loader";

export default function Bans() {
  var [active, setActive] = React.useState([]);
  var [history, setHistory] = React.useState([]);
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [acting, setActing] = React.useState(null);

  function fetchList() {
    setLoading(true);
    apiGet("/api/admin/bans").then(function (d) {
      setActive(d.activeBans || d.bans || []);
      setHistory(d.history || []);
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchList(); }, []);

  function unban(userId) {
    if (!window.confirm("确定解除这个账号的封禁吗？")) return;
    setActing(userId);
    apiPost("/api/admin/unban/" + userId, {}).then(function (d) {
      setMsg({ type: "success", text: d.message || "已解除封禁" });
      fetchList();
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setActing(null); });
  }

  function renderRows(rows, showAction) {
    if (!rows.length) {
      return React.createElement("tr", null,
        React.createElement("td", { colSpan: showAction ? 6 : 5, style: { textAlign: "center", padding: 20 } }, "暂无记录")
      );
    }
    return rows.map(function (b) {
      return React.createElement("tr", { key: b.id || (b.user_id + "-" + b.created_at) },
        React.createElement("td", null, b.nickname || b.username || ("#" + b.user_id)),
        React.createElement("td", null, b.reason || "-"),
        React.createElement("td", null, b.admin_name || b.banned_by || "-"),
        React.createElement("td", null, b.created_at ? new Date(b.created_at).toLocaleString("zh-CN") : "-"),
        React.createElement("td", null, b.is_permanent || !b.expires_at ? "永久" : new Date(b.expires_at).toLocaleString("zh-CN")),
        showAction ? React.createElement("td", null,
          React.createElement(Btn, {
            variant: "primary",
            onClick: function () { unban(b.user_id); },
            disabled: acting === b.user_id
          }, acting === b.user_id ? "处理中..." : "解除封禁")
        ) : null
      );
    });
  }

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, {
      title: "封禁管理",
      subtitle: "查看当前封禁中的账号和历史记录，支持一键解除封禁。",
      actions: React.createElement(Btn, { variant: "ghost", onClick: fetchList }, "刷新")
    },
      loading ? React.createElement(Loader, null) : React.createElement("div", { style: { display: "grid", gap: 20 } },
        React.createElement("div", null,
          React.createElement("h3", { style: { margin: "0 0 12px", fontSize: 16 } }, "当前封禁 ", React.createElement(Badge, { type: "danger" }, String(active.length))),
          React.createElement("div", { className: "table-wrap" },
            React.createElement("table", null,
              React.createElement("thead", null, React.createElement("tr", null, ["用户", "原因", "操作人", "封禁时间", "到期时间", "操作"].map(function (h) {
                return React.createElement("th", { key: h }, h);
              }))),
              React.createElement("tbody", null, renderRows(active, true))
            )
          )
        ),
        React.createElement("div", null,
          React.createElement("h3", { style: { margin: "0 0 12px", fontSize: 16 } }, "历史记录"),
          React.createElement("div", { className: "table-wrap" },
            React.createElement("table", null,
              React.createElement("thead", null, React.createElement("tr", null, ["用户", "原因", "操作人", "封禁时间", "到期时间"].map(function (h) {
                return React.createElement("th", { key: h }, h);
              }))),
              React.createElement("tbody", null, renderRows(history, false))
            )
          )
        )
      )
    )
  );
}
