import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import Loader from "../components/Loader";
import { apiGet, apiPost } from "../shared/api_new";

export default function Permissions() {
  var [permissions, setPermissions] = React.useState([]);
  var [users, setUsers] = React.useState([]);
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [selectedUser, setSelectedUser] = React.useState(null);
  var [userPerms, setUserPerms] = React.useState([]);
  var [permLoading, setPermLoading] = React.useState(false);
  var [saving, setSaving] = React.useState(false);

  function fetchData() {
    setLoading(true);
    apiGet("/api/admin/permissions").then(function (d) {
      setPermissions(d.permissions || []);
      setUsers((d.users || []).filter(function (u) { return u.role !== "admin"; }));
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchData(); }, []);

  function selectUser(u) {
    setSelectedUser(u);
    setPermLoading(true);
    apiGet("/api/admin/users/" + u.id + "/permissions").then(function (d) {
      setUserPerms(d.permissionIds || []);
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setPermLoading(false); });
  }

  function togglePerm(permId) {
    if (userPerms.indexOf(permId) >= 0) {
      setUserPerms(userPerms.filter(function (id) { return id !== permId; }));
    } else {
      setUserPerms(userPerms.concat([permId]));
    }
  }

  function save() {
    if (!selectedUser) return;
    setSaving(true);
    apiPost("/api/admin/users/" + selectedUser.id + "/permissions", { permissionIds: userPerms }).then(function (d) {
      setMsg({ type: "success", text: d.message || "权限已更新" });
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setSaving(false); });
  }

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, { title: "权限管理", subtitle: "为普通用户和版主配置细粒度权限。管理员默认拥有全部权限。" },
      loading ? React.createElement(Loader, null) : React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 18 } },
        React.createElement("div", null,
          React.createElement("h4", { style: { marginTop: 0 } }, "用户列表"),
          React.createElement("div", { className: "table-wrap" },
            React.createElement("table", null,
              React.createElement("thead", null, React.createElement("tr", null, ["用户", "角色", "操作"].map(function (h) { return React.createElement("th", { key: h }, h); }))),
              React.createElement("tbody", null, users.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 3, style: { textAlign: "center", padding: 20 } }, "没有可管理的用户")) : users.map(function (u) {
                return React.createElement("tr", { key: u.id, style: selectedUser && selectedUser.id === u.id ? { background: "#eef2ff" } : null },
                  React.createElement("td", null, (u.nickname || u.username) + " (#" + u.id + ")"),
                  React.createElement("td", null, React.createElement(Badge, { type: "info" }, u.role === "moderator" ? "版主" : "用户")),
                  React.createElement("td", null, React.createElement(Btn, { variant: "primary", onClick: function () { selectUser(u); } }, "设置权限"))
                );
              }))
            )
          )
        ),
        React.createElement("div", null,
          React.createElement("h4", { style: { marginTop: 0 } }, selectedUser ? ("权限设置 - " + (selectedUser.nickname || selectedUser.username)) : "请选择用户"),
          !selectedUser ? React.createElement("div", { className: "empty" }, "从左侧选择用户后配置权限") :
          permLoading ? React.createElement(Loader, null) :
          React.createElement("div", null,
            React.createElement("div", { style: { display: "grid", gap: 8, marginBottom: 16 } }, permissions.map(function (p) {
              var checked = userPerms.indexOf(p.id) >= 0;
              return React.createElement("label", {
                key: p.id,
                style: { display: "flex", gap: 10, alignItems: "flex-start", padding: 12, border: "1px solid #e5edf7", borderRadius: 12, background: checked ? "#f5f3ff" : "#fff", cursor: "pointer" }
              },
                React.createElement("input", { type: "checkbox", checked: checked, onChange: function () { togglePerm(p.id); } }),
                React.createElement("div", null,
                  React.createElement("div", { style: { fontWeight: 600 } }, p.name || p.code || ("权限 #" + p.id)),
                  React.createElement("div", { style: { fontSize: 12, color: "#64748b" } }, p.description || p.code || "")
                )
              );
            })),
            React.createElement(Btn, { variant: "primary", onClick: save, disabled: saving }, saving ? "保存中..." : "保存权限")
          )
        )
      )
    )
  );
}
