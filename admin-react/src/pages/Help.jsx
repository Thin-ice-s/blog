import React from "react";
import { Panel, Btn } from "../components/Button";
import Loader from "../components/Loader";
import { apiGet, apiPost } from "../shared/api_new";

export default function Help() {
  var [articles, setArticles] = React.useState([]);
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [form, setForm] = React.useState({ title: "", content: "", sort_order: 0 });
  var [editing, setEditing] = React.useState(null);

  function fetchList() {
    setLoading(true);
    apiGet("/api/admin/help").then(function (d) {
      setArticles(d.articles || []);
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchList(); }, []);

  function save() {
    var data = {
      title: String(form.title || "").trim(),
      content: form.content || "",
      sort_order: Number(form.sort_order) || 0
    };
    if (!data.title) return setMsg({ type: "error", text: "标题不能为空" });
    var body = editing ? Object.assign({}, data, { id: editing }) : data;
    apiPost("/api/admin/help", body).then(function () {
      setMsg({ type: "success", text: editing ? "更新成功" : "创建成功" });
      setForm({ title: "", content: "", sort_order: 0 });
      setEditing(null);
      fetchList();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  function edit(a) {
    setEditing(a.id);
    setForm({ title: a.title || "", content: a.content || "", sort_order: a.sort_order || 0 });
  }

  function cancelEdit() {
    setEditing(null);
    setForm({ title: "", content: "", sort_order: 0 });
  }

  function remove(id) {
    if (!window.confirm("确定要删除该帮助文章吗？")) return;
    apiPost("/api/admin/help/delete/" + id, {}).then(function () {
      setMsg({ type: "success", text: "删除成功" });
      fetchList();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  var inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid #d7e0ef", borderRadius: 12, fontSize: 14, boxSizing: "border-box" };

  return React.createElement(Panel, { title: "帮助管理", subtitle: "管理帮助中心文章" },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement("div", { className: "section-card", style: { marginBottom: 16, padding: 16 } },
      React.createElement("h3", { style: { marginBottom: 12 } }, editing ? "编辑帮助文章" : "新建帮助文章"),
      React.createElement("div", { style: { display: "grid", gap: 12 } },
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 140px", gap: 12 } },
          React.createElement("input", { type: "text", placeholder: "请输入文章标题", value: form.title, onChange: function (e) { setForm(Object.assign({}, form, { title: e.target.value })); }, style: inputStyle }),
          React.createElement("input", { type: "number", min: 0, value: form.sort_order, onChange: function (e) { setForm(Object.assign({}, form, { sort_order: e.target.value })); }, style: inputStyle })
        ),
        React.createElement("textarea", { rows: 6, placeholder: "请输入文章内容（支持HTML）", value: form.content, onChange: function (e) { setForm(Object.assign({}, form, { content: e.target.value })); }, style: inputStyle }),
        React.createElement("div", { style: { display: "flex", gap: 12 } },
          React.createElement(Btn, { variant: "primary", onClick: save }, editing ? "更新" : "发布"),
          editing ? React.createElement(Btn, { variant: "ghost", onClick: cancelEdit }, "取消") : null
        )
      )
    ),
    loading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
      React.createElement("table", null,
        React.createElement("thead", null, React.createElement("tr", null, ["ID", "标题", "排序", "更新时间", "操作"].map(function (h) {
          return React.createElement("th", { key: h }, h);
        }))),
        React.createElement("tbody", null, articles.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 5, style: { textAlign: "center", padding: 20 } }, "暂无帮助文章")) : articles.map(function (a) {
          return React.createElement("tr", { key: a.id },
            React.createElement("td", null, a.id),
            React.createElement("td", { style: { fontWeight: 600 } }, a.title),
            React.createElement("td", null, a.sort_order || 0),
            React.createElement("td", null, a.updated_at ? new Date(a.updated_at).toLocaleString("zh-CN") : "-"),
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
