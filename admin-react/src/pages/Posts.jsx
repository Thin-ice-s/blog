import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost } from "../shared/api_new";
import Loader from "../components/Loader";

export default function Posts() {
  var [posts, setPosts] = React.useState([]);
  var [cats, setCats] = React.useState([]);
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [q, setQ] = React.useState("");
  var [idLookup, setIdLookup] = React.useState("");
  var [acting, setActing] = React.useState(null);
  var [selected, setSelected] = React.useState([]);
  var [moveCatId, setMoveCatId] = React.useState("");
  var [purchasePanel, setPurchasePanel] = React.useState(null);
  var [purchaseData, setPurchaseData] = React.useState([]);

  function fetchList() {
    setLoading(true);
    var params = q ? ("?q=" + encodeURIComponent(q)) : "";
    apiGet("/api/admin/posts" + params).then(function (d) {
      setPosts(d.posts || []);
      setCats(d.categories || []);
    }).catch(function (e) {
      var inj = typeof window !== "undefined" ? window.__APP_DATA__ : null;
      if (inj && inj.posts) {
        setPosts(inj.posts);
        setCats(inj.categories || []);
      } else {
        setMsg({ type: "error", text: e.message });
      }
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchList(); }, []);

  function doAction(id, action, extra) {
    if (!window.confirm("确认执行此操作？")) return;
    setActing(id + "-" + action);
    if (action === "delete") {
      fetch("/api/admin/delete-post/" + id, { method: "POST", credentials: "include" })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d.success) { setMsg({ type: "success", text: "已删除" }); fetchList(); }
          else throw new Error(d.message || "删除失败");
        }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
        .then(function () { setActing(null); });
      return;
    }
    var ep = "";
    var body = extra || {};
    if (action === "review_approve") ep = "/review/approve";
    else if (action === "review_reject") { ep = "/review/reject"; body = { reason: "管理员驳回" }; }
    else if (action === "sticky") ep = "/sticky";
    else if (action === "featured") ep = "/featured";
    else if (action === "hide") ep = "/hide";
    apiPost("/api/admin/posts/" + id + ep, body).then(function (d) {
      setMsg({ type: "success", text: d.message || "操作成功" });
      fetchList();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(null); });
  }

  function toggleSelectAll(e) {
    if (e.target.checked) setSelected(filtered.map(function (p) { return p.id; }));
    else setSelected([]);
  }

  function toggleSelect(id) {
    if (selected.indexOf(id) >= 0) setSelected(selected.filter(function (s) { return s !== id; }));
    else setSelected(selected.concat([id]));
  }

  function moveSelected() {
    if (!selected.length || !moveCatId) return setMsg({ type: "error", text: "请选择帖子和目标板块" });
    setActing("move");
    apiPost("/api/admin/posts/move-category", { postIds: selected, categoryId: Number(moveCatId) }).then(function (d) {
      setMsg({ type: "success", text: d.message || ("已移动 " + selected.length + " 篇帖子") });
      setSelected([]);
      fetchList();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(null); });
  }

  function focusPostById() {
    var id = idLookup.trim();
    if (!id) return;
    var el = document.querySelector('[data-post-id="' + id + '"]');
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.style.background = "#eef2ff";
      setTimeout(function () { el.style.background = ""; }, 1500);
    } else {
      setMsg({ type: "error", text: "未找到 ID 为 " + id + " 的帖子" });
    }
  }

  function showPurchaseStats(postId, postTitle) {
    setActing("purchase-" + postId);
    apiGet("/api/admin/posts/" + postId + "/purchases").then(function (d) {
      setPurchasePanel({ id: postId, title: postTitle });
      setPurchaseData(d.purchases || d.rows || []);
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(null); });
  }

  var filtered = posts.filter(function (p) {
    if (!q) return true;
    var kw = q.toLowerCase();
    return String(p.id).includes(kw) || String(p.title || "").toLowerCase().includes(kw) ||
      String(p.username || "").toLowerCase().includes(kw) || String(p.nickname || "").toLowerCase().includes(kw);
  });

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, {
      title: "帖子管理",
      subtitle: "置顶、加精、隐藏、移动板块、购买记录与删除",
      actions: React.createElement(Btn, { variant: "primary", onClick: fetchList }, "刷新")
    },
      React.createElement("div", { style: { display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" } },
        React.createElement("input", {
          placeholder: "搜索标题/作者/ID", value: q,
          onChange: function (e) { setQ(e.target.value); },
          onKeyDown: function (e) { if (e.key === "Enter") fetchList(); },
          style: { flex: 1, minWidth: 180, padding: "11px 12px", border: "1px solid #dbe3f2", borderRadius: 12, font: "inherit" }
        }),
        React.createElement("input", {
          placeholder: "输入ID快速定位", value: idLookup,
          onChange: function (e) { setIdLookup(e.target.value); },
          style: { width: 160, padding: "11px 12px", border: "1px solid #dbe3f2", borderRadius: 12, font: "inherit" }
        }),
        React.createElement(Btn, { variant: "primary", onClick: focusPostById }, "快速定位")
      ),
      React.createElement("div", { style: { display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap", alignItems: "center" } },
        React.createElement("span", { style: { fontSize: 13, color: "#64748b" } }, "已选 " + selected.length + " 篇"),
        React.createElement("select", {
          value: moveCatId, onChange: function (e) { setMoveCatId(e.target.value); },
          style: { padding: "10px 12px", border: "1px solid #dbe3f2", borderRadius: 12, font: "inherit" }
        },
          React.createElement("option", { value: "" }, "-- 目标板块 --"),
          cats.map(function (c) { return React.createElement("option", { key: c.id, value: String(c.id) }, c.name); })
        ),
        React.createElement(Btn, { variant: "primary", onClick: moveSelected, disabled: acting === "move" }, "移动选中帖子")
      ),
      loading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
        React.createElement("table", null,
          React.createElement("thead", null, React.createElement("tr", null,
            React.createElement("th", null, React.createElement("input", { type: "checkbox", onChange: toggleSelectAll, checked: selected.length > 0 && selected.length === filtered.length })),
            ["ID", "标题", "作者", "板块", "类型", "价格", "状态", "审核", "操作"].map(function (h) { return React.createElement("th", { key: h }, h); })
          )),
          React.createElement("tbody", { id: "posts-table-body" }, filtered.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 10, style: { textAlign: "center", padding: 20 } }, "暂无帖子")) : filtered.map(function (p) {
            return React.createElement("tr", { key: p.id, "data-post-id": String(p.id) },
              React.createElement("td", null, React.createElement("input", { type: "checkbox", checked: selected.indexOf(p.id) >= 0, onChange: function () { toggleSelect(p.id); } })),
              React.createElement("td", null, p.id),
              React.createElement("td", { style: { fontWeight: 600, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis" } },
                React.createElement("a", { href: "/post/" + p.id, target: "_blank", rel: "noreferrer" }, p.title)
              ),
              React.createElement("td", null, p.nickname || p.username || "-"),
              React.createElement("td", null, p.category_name || "-"),
              React.createElement("td", null, React.createElement(Badge, { type: p.access_type === "paid" ? "danger" : p.access_type === "vip" ? "ok" : "info" }, p.access_type === "paid" ? "付费" : p.access_type === "vip" ? "VIP" : "公开")),
              React.createElement("td", null, p.access_type === "paid" ? ((p.purchase_price || 0) + " 积分") : "-"),
              React.createElement("td", null, React.createElement(Badge, { type: p.status === "hidden" ? "warn" : "ok" }, p.status === "hidden" ? "隐藏" : (p.status || "公开"))),
              React.createElement("td", null, React.createElement(Badge, { type: p.review_status === "pending" ? "warn" : p.review_status === "rejected" ? "danger" : "ok" }, p.review_status || "-")),
              React.createElement("td", null,
                React.createElement("div", { style: { display: "flex", gap: 4, flexWrap: "wrap" } },
                  React.createElement(Btn, { variant: p.is_sticky ? "primary" : "ghost", onClick: function () { doAction(p.id, "sticky", { is_sticky: !p.is_sticky }); }, style: { padding: "6px 10px", fontSize: 12 } }, p.is_sticky ? "取消置顶" : "置顶"),
                  React.createElement(Btn, { variant: p.is_featured ? "primary" : "ghost", onClick: function () { doAction(p.id, "featured", { is_featured: !p.is_featured }); }, style: { padding: "6px 10px", fontSize: 12 } }, p.is_featured ? "取消加精" : "加精"),
                  React.createElement(Btn, { variant: "ghost", onClick: function () { doAction(p.id, "hide", { reason: "管理员手动隐藏帖子" }); }, style: { padding: "6px 10px", fontSize: 12 } }, p.status === "hidden" ? "已隐藏" : "隐藏"),
                  p.review_status === "pending" ? React.createElement(Btn, { variant: "success", onClick: function () { doAction(p.id, "review_approve"); }, style: { padding: "6px 10px", fontSize: 12 } }, "通过") : null,
                  p.review_status === "pending" ? React.createElement(Btn, { variant: "danger", onClick: function () { doAction(p.id, "review_reject"); }, style: { padding: "6px 10px", fontSize: 12 } }, "拒绝") : null,
                  React.createElement(Btn, { variant: "ghost", onClick: function () { showPurchaseStats(p.id, p.title); }, style: { padding: "6px 10px", fontSize: 12 } }, "购买记录"),
                  React.createElement(Btn, { variant: "danger", onClick: function () { doAction(p.id, "delete"); }, style: { padding: "6px 10px", fontSize: 12 } }, "删除")
                )
              )
            );
          }))
        )
      ),
      purchasePanel ? React.createElement("div", { style: { marginTop: 16, padding: 16, border: "1px solid #e5edf7", borderRadius: 16, background: "#fafcff" } },
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 12 } },
          React.createElement("h4", { style: { margin: 0 } }, "购买记录 - " + purchasePanel.title),
          React.createElement(Btn, { variant: "ghost", onClick: function () { setPurchasePanel(null); } }, "关闭")
        ),
        React.createElement("div", { className: "table-wrap" },
          React.createElement("table", null,
            React.createElement("thead", null, React.createElement("tr", null, ["用户", "金额", "方式", "时间"].map(function (h) { return React.createElement("th", { key: h }, h); }))),
            React.createElement("tbody", null, purchaseData.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 4, style: { textAlign: "center", padding: 16 } }, "暂无购买记录")) : purchaseData.map(function (row, i) {
              return React.createElement("tr", { key: i },
                React.createElement("td", null, row.nickname || row.username || ("#" + row.user_id)),
                React.createElement("td", null, row.price || row.amount || row.points || "-"),
                React.createElement("td", null, row.payment_method || "-"),
                React.createElement("td", null, row.created_at ? new Date(row.created_at).toLocaleString("zh-CN") : "-")
              );
            }))
          )
        )
      ) : null
    )
  );
}
