import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import Loader from "../components/Loader";
import { apiGet, apiPost, apiDelete } from "../shared/api_new";

export default function Announcements() {
  var [announcements, setAnnouncements] = React.useState([]);
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [form, setForm] = React.useState({ title: "", content: "", is_active: true });
  var [editing, setEditing] = React.useState(null);

  function fetchList() {
    setLoading(true);
    apiGet("/api/admin/announcements").then(function (d) {
      setAnnouncements(d.announcements || []);
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchList(); }, []);

  function save() {
    var data = {
      title: String(form.title || "").trim(),
      content: String(form.content || "").trim(),
      is_active: !!form.is_active
    };
    if (!data.title || !data.content) return setMsg({ type: "error", text: "标题和内容不能为空" });
    var url = editing ? "/api/admin/announcements/" + editing : "/api/admin/announcements";
    apiPost(url, data).then(function () {
      setMsg({ type: "success", text: editing ? "更新成功" : "创建成功" });
      setForm({ title: "", content: "", is_active: true });
      setEditing(null);
      fetchList();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  function edit(a) {
    setEditing(a.id);
    setForm({ title: a.title || "", content: a.content || "", is_active: !!a.is_active });
  }

  function cancelEdit() {
    setEditing(null);
    setForm({ title: "", content: "", is_active: true });
  }

  function remove(id) {
    if (!window.confirm("确定要删除该公告吗？")) return;
    apiDelete("/api/admin/announcements/" + id).then(function () {
      setMsg({ type: "success", text: "删除成功" });
      fetchList();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  var inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid #d7e0ef", borderRadius: 12, fontSize: 14, boxSizing: "border-box" };

  return React.createElement(Panel, { title: "公告管理", subtitle: "创建、编辑和发布站点公告" },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement("div", { className: "section-card", style: { marginBottom: 16, padding: 16 } },
      React.createElement("h3", { style: { marginBottom: 12 } }, editing ? "编辑公告" : "新建公告"),
      React.createElement("div", { style: { display: "grid", gap: 12 } },
        React.createElement("input", { type: "text", placeholder: "请输入公告标题", value: form.title, onChange: function (e) { setForm(Object.assign({}, form, { title: e.target.value })); }, style: inputStyle }),
        React.createElement("textarea", { rows: 4, placeholder: "请输入公告内容", value: form.content, onChange: function (e) { setForm(Object.assign({}, form, { content: e.target.value })); }, style: inputStyle }),
        React.createElement("label", { style: { display: "flex", gap: 8, alignItems: "center" } },
          React.createElement("input", { type: "checkbox", checked: !!form.is_active, onChange: function (e) { setForm(Object.assign({}, form, { is_active: e.target.checked })); } }),
          "启用公告"
        ),
        React.createElement("div", { style: { display: "flex", gap: 12 } },
          React.createElement(Btn, { variant: "primary", onClick: save }, editing ? "更新" : "发布"),
          editing ? React.createElement(Btn, { variant: "ghost", onClick: cancelEdit }, "取消") : null
        )
      )
    ),
    loading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
      React.createElement("table", null,
        React.createElement("thead", null, React.createElement("tr", null, ["ID", "标题", "内容预览", "状态", "创建时间", "操作"].map(function (h) {
          return React.createElement("th", { key: h }, h);
        }))),
        React.createElement("tbody", null, announcements.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 6, style: { textAlign: "center", padding: 20 } }, "暂无公告")) : announcements.map(function (a) {
          return React.createElement("tr", { key: a.id },
            React.createElement("td", null, a.id),
            React.createElement("td", { style: { fontWeight: 600 } }, a.title),
            React.createElement("td", { style: { maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis" } }, (a.content || "").slice(0, 60)),
            React.createElement("td", null, React.createElement(Badge, { type: a.is_active ? "ok" : "warn" }, a.is_active ? "启用" : "停用")),
            React.createElement("td", null, a.created_at ? new Date(a.created_at).toLocaleString("zh-CN") : "-"),
            React.createElement("td", null,
              React.createElement(Btn, { variant: "ghost", onClick: function () { edit(a); } }, "编辑"), " ",
              React.createElement(Btn, { variant: "danger", onClick: function () { remove(a.id); } }, "删除")
            )
          );
        }))
      )
    )
  );
}
