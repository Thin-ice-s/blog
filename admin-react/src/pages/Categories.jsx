import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost, apiDelete, apiPostForm } from "../shared/api_new";
import Loader from "../components/Loader";

var emptyForm = { name: "", description: "", color: "#4f46e5", sort_order: 0, access_type: "public", vip_level_required: 0, price: 0, required_level: 0, icon: "" };

export default function Categories() {
  var [cats, setCats] = React.useState([]);
  var [grants, setGrants] = React.useState([]);
  var [loading, setLoading] = React.useState(true);
  var [grantLoading, setGrantLoading] = React.useState(false);
  var [msg, setMsg] = React.useState(null);
  var [editId, setEditId] = React.useState(null);
  var [form, setForm] = React.useState(Object.assign({}, emptyForm));
  var [grantUserId, setGrantUserId] = React.useState("");
  var [grantCatId, setGrantCatId] = React.useState("");
  var [grantAmount, setGrantAmount] = React.useState("0");
  var fileRef = React.useRef(null);

  function fetchCats() {
    setLoading(true);
    apiGet("/api/admin/categories").then(function (d) {
      setCats(d.categories || []);
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setLoading(false); });
  }

  function fetchGrants() {
    setGrantLoading(true);
    apiGet("/api/admin/category-access/grants").then(function (d) {
      setGrants(d.grants || []);
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setGrantLoading(false); });
  }

  React.useEffect(function () {
    fetchCats();
    fetchGrants();
  }, []);

  function resetForm() {
    setForm(Object.assign({}, emptyForm));
    setEditId(null);
  }

  function editCat(c) {
    setForm({
      name: c.name || "",
      description: c.description || "",
      color: c.color || "#4f46e5",
      sort_order: c.sort_order || 0,
      access_type: c.access_type || "public",
      vip_level_required: c.vip_level_required || 0,
      price: c.price || 0,
      required_level: c.required_level || 0,
      icon: c.icon || ""
    });
    setEditId(c.id);
  }

  function saveCat() {
    if (!form.name.trim()) return setMsg({ type: "error", text: "板块名称不能为空" });
    var url = editId ? "/api/admin/categories/" + editId : "/api/admin/categories";
    var method = editId ? "PUT" : "POST";
    fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form)
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.success) {
        setMsg({ type: "success", text: d.message || "保存成功" });
        resetForm();
        fetchCats();
      } else throw new Error(d.message || "保存失败");
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  function deleteCat(id) {
    if (!window.confirm("确认删除该板块？相关帖子将被设置为无板块。")) return;
    fetch("/api/admin/categories/" + id, { method: "DELETE", credentials: "include" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.success) {
          setMsg({ type: "success", text: d.message || "删除成功" });
          fetchCats();
        } else throw new Error(d.message || "删除失败");
      }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  function uploadIcon(file) {
    if (!file) return;
    var fd = new FormData();
    fd.append("icon", file);
    apiPostForm("/api/admin/categories/upload-icon", fd).then(function (d) {
      setForm(Object.assign({}, form, { icon: d.url || d.path || d.icon || "" }));
      setMsg({ type: "success", text: "图标上传成功" });
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  function saveGrant() {
    var userId = Number(grantUserId);
    var categoryId = Number(grantCatId);
    if (!userId || !categoryId) return setMsg({ type: "error", text: "请填写用户 ID 并选择分类" });
    apiPost("/api/admin/category-access/grant", {
      userId: userId,
      categoryId: categoryId,
      paidAmount: Number(grantAmount) || 0,
      accessSource: "admin_grant"
    }).then(function (d) {
      setMsg({ type: "success", text: d.message || "授权已保存" });
      setGrantUserId("");
      setGrantAmount("0");
      fetchGrants();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  function revokeGrant(userId, categoryId) {
    if (!window.confirm("确认撤销该授权？")) return;
    apiDelete("/api/admin/category-access/grant", { userId: userId, categoryId: categoryId }).then(function (d) {
      setMsg({ type: "success", text: d.message || "已撤销" });
      fetchGrants();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  var inputStyle = { padding: "10px 12px", border: "1px solid #d7e0ef", borderRadius: 12, fontSize: 14, boxSizing: "border-box", width: "100%" };

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, { title: "板块管理", subtitle: "创建和管理板块分类" },
      React.createElement("div", { style: { marginBottom: 16, padding: 16, border: "1px solid #e5edf7", borderRadius: 16, background: "#fafcff" } },
        React.createElement("h4", { style: { margin: "0 0 12px", fontSize: 15 } }, editId ? "编辑板块" : "新建板块"),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 } },
          React.createElement("input", { placeholder: "板块名称", value: form.name, onChange: function (e) { setForm(Object.assign({}, form, { name: e.target.value })); }, style: inputStyle }),
          React.createElement("input", { type: "color", value: form.color, onChange: function (e) { setForm(Object.assign({}, form, { color: e.target.value })); }, style: { padding: 4, border: "1px solid #d7e0ef", borderRadius: 12, height: 42 } }),
          React.createElement("input", { type: "number", placeholder: "排序", value: form.sort_order, onChange: function (e) { setForm(Object.assign({}, form, { sort_order: Number(e.target.value) })); }, style: inputStyle }),
          React.createElement("select", { value: form.access_type, onChange: function (e) { setForm(Object.assign({}, form, { access_type: e.target.value })); }, style: inputStyle },
            React.createElement("option", { value: "public" }, "公开"),
            React.createElement("option", { value: "vip" }, "VIP"),
            React.createElement("option", { value: "paid" }, "付费"),
            React.createElement("option", { value: "level" }, "等级")
          ),
          form.access_type === "vip" ? React.createElement("input", { type: "number", placeholder: "VIP 等级要求", value: form.vip_level_required, onChange: function (e) { setForm(Object.assign({}, form, { vip_level_required: Number(e.target.value) })); }, style: inputStyle }) : null,
          form.access_type === "paid" ? React.createElement("input", { type: "number", placeholder: "价格", value: form.price, onChange: function (e) { setForm(Object.assign({}, form, { price: Number(e.target.value) })); }, style: inputStyle }) : null,
          form.access_type === "level" ? React.createElement("input", { type: "number", placeholder: "等级要求", value: form.required_level, onChange: function (e) { setForm(Object.assign({}, form, { required_level: Number(e.target.value) })); }, style: inputStyle }) : null,
          React.createElement("input", { placeholder: "图标 URL", value: form.icon, onChange: function (e) { setForm(Object.assign({}, form, { icon: e.target.value })); }, style: inputStyle }),
          React.createElement("div", null,
            React.createElement("input", { type: "file", accept: "image/*", ref: fileRef, style: { display: "none" }, onChange: function (e) { uploadIcon(e.target.files && e.target.files[0]); } }),
            React.createElement(Btn, { variant: "ghost", onClick: function () { fileRef.current && fileRef.current.click(); } }, "上传图标")
          ),
          React.createElement("input", { placeholder: "说明", value: form.description, onChange: function (e) { setForm(Object.assign({}, form, { description: e.target.value })); }, style: Object.assign({}, inputStyle, { gridColumn: "1 / -1" }) })
        ),
        React.createElement("div", { style: { marginTop: 12, display: "flex", gap: 8 } },
          React.createElement(Btn, { variant: "primary", onClick: saveCat }, editId ? "更新" : "创建"),
          editId ? React.createElement(Btn, { variant: "ghost", onClick: resetForm }, "取消") : null
        )
      ),
      loading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
        React.createElement("table", null,
          React.createElement("thead", null, React.createElement("tr", null, ["ID", "名称", "访问", "排序", "帖子", "操作"].map(function (h) {
            return React.createElement("th", { key: h }, h);
          }))),
          React.createElement("tbody", null, cats.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 6, style: { textAlign: "center", padding: 20 } }, "暂无板块")) : cats.map(function (c) {
            var accessLabels = { public: "公开", vip: "VIP", paid: "付费", level: "等级" };
            return React.createElement("tr", { key: c.id },
              React.createElement("td", null, String(c.id)),
              React.createElement("td", null,
                React.createElement("span", { style: { display: "inline-block", width: 12, height: 12, borderRadius: 999, background: c.color || "#4f46e5", marginRight: 8, verticalAlign: "middle" } }),
                c.name
              ),
              React.createElement("td", null, React.createElement(Badge, { type: "info" }, accessLabels[c.access_type] || c.access_type)),
              React.createElement("td", null, String(c.sort_order || 0)),
              React.createElement("td", null, String(c.post_count || 0)),
              React.createElement("td", null,
                React.createElement("div", { style: { display: "flex", gap: 6 } },
                  React.createElement(Btn, { variant: "ghost", onClick: function () { editCat(c); } }, "编辑"),
                  React.createElement(Btn, { variant: "danger", onClick: function () { deleteCat(c.id); } }, "删除")
                )
              )
            );
          }))
        )
      )
    ),
    React.createElement(Panel, { title: "分类授权管理", subtitle: "管理用户对分类（特别是付费分类）的访问权限" },
      React.createElement("div", { style: { marginBottom: 16, padding: 16, border: "1px solid #e5edf7", borderRadius: 16, background: "#fafcff" } },
        React.createElement("div", { style: { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" } },
          React.createElement("div", null,
            React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "用户 ID"),
            React.createElement("input", { type: "number", value: grantUserId, onChange: function (e) { setGrantUserId(e.target.value); }, style: Object.assign({}, inputStyle, { width: 120 }) })
          ),
          React.createElement("div", null,
            React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "目标分类"),
            React.createElement("select", { value: grantCatId, onChange: function (e) { setGrantCatId(e.target.value); }, style: Object.assign({}, inputStyle, { minWidth: 150 }) },
              React.createElement("option", { value: "" }, "-- 选择分类 --"),
              cats.map(function (c) { return React.createElement("option", { key: c.id, value: String(c.id) }, c.name); })
            )
          ),
          React.createElement("div", null,
            React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "付费金额"),
            React.createElement("input", { type: "number", min: 0, value: grantAmount, onChange: function (e) { setGrantAmount(e.target.value); }, style: Object.assign({}, inputStyle, { width: 100 }) })
          ),
          React.createElement(Btn, { variant: "primary", onClick: saveGrant }, "保存授权")
        )
      ),
      grantLoading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
        React.createElement("table", null,
          React.createElement("thead", null, React.createElement("tr", null, ["用户", "分类", "来源", "金额", "授权时间", "操作"].map(function (h) {
            return React.createElement("th", { key: h }, h);
          }))),
          React.createElement("tbody", null, grants.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 6, style: { textAlign: "center", padding: 20 } }, "暂无授权记录")) : grants.map(function (g) {
            return React.createElement("tr", { key: g.user_id + "-" + g.category_id },
              React.createElement("td", null, g.nickname || g.username || ("#" + g.user_id)),
              React.createElement("td", null, g.category_name || ("#" + g.category_id)),
              React.createElement("td", null, g.access_source === "purchase" ? "购买" : "管理员授权"),
              React.createElement("td", null, (g.paid_amount || 0) + " 元"),
              React.createElement("td", null, g.granted_at ? new Date(g.granted_at).toLocaleString("zh-CN") : "-"),
              React.createElement("td", null, React.createElement(Btn, { variant: "danger", onClick: function () { revokeGrant(g.user_id, g.category_id); }, style: { padding: "4px 10px", fontSize: 12 } }, "撤销"))
            );
          }))
        )
      )
    )
  );
}
