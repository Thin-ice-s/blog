import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import Loader from "../components/Loader";
import { apiGet, apiPost } from "../shared/api_new";

function TabBar({ tabs, active, onChange }) {
  return React.createElement("div", { className: "tab-bar", style: { display: "flex", gap: 8, marginBottom: 16, borderBottom: "1px solid #e5edf7", paddingBottom: 8 } },
    tabs.map(function (t) {
      return React.createElement("button", {
        key: t.key,
        className: "tab" + (active === t.key ? " active" : ""),
        onClick: function () { onChange(t.key); },
        style: {
          padding: "10px 16px", border: "none", borderRadius: 12, cursor: "pointer", font: "inherit", fontWeight: 700,
          background: active === t.key ? "linear-gradient(135deg,#667eea,#4f46e5)" : "#eef2ff",
          color: active === t.key ? "#fff" : "#4338ca"
        }
      }, t.label);
    })
  );
}

function ForbiddenWordsTab() {
  var [words, setWords] = React.useState("");
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [saving, setSaving] = React.useState(false);

  React.useEffect(function () {
    apiGet("/api/admin/moderation/forbidden-words").then(function (d) {
      var list = d.words || d.forbiddenWords || [];
      if (Array.isArray(list)) {
        setWords(list.map(function (w) { return typeof w === "string" ? w : w.word; }).join("\n"));
      } else {
        setWords(String(d.text || d.forbiddenWordsText || ""));
      }
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setLoading(false); });
  }, []);

  function save() {
    setSaving(true);
    apiPost("/api/admin/moderation/forbidden-words", { words: words }).then(function (d) {
      setMsg({ type: "success", text: d.message || "保存成功" });
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setSaving(false); });
  }

  if (loading) return React.createElement(Loader, null);
  return React.createElement("div", null,
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement("p", { className: "muted", style: { marginTop: 0 } }, "每行一个词，或用空格分隔。发帖时会自动检测标题和正文。"),
    React.createElement("textarea", {
      rows: 12, value: words, onChange: function (e) { setWords(e.target.value); },
      style: { width: "100%", padding: 12, border: "1px solid #d7e0ef", borderRadius: 12, font: "inherit", boxSizing: "border-box", marginBottom: 12 }
    }),
    React.createElement(Btn, { variant: "primary", onClick: save, disabled: saving }, saving ? "保存中..." : "保存违禁词")
  );
}

function PostReviewsTab() {
  var [posts, setPosts] = React.useState([]);
  var [stats, setStats] = React.useState({});
  var [loading, setLoading] = React.useState(true);
  var [acting, setActing] = React.useState(null);
  var [msg, setMsg] = React.useState(null);

  function fetchReviews() {
    setLoading(true);
    apiGet("/api/admin/post-reviews").then(function (d) {
      setPosts(d.posts || []);
      setStats(d.stats || {});
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchReviews(); }, []);

  function processReview(post, action) {
    var label = action === "approve" ? "通过" : "驳回";
    if (!window.confirm("确认对帖子「" + post.title + "」执行「" + label + "」操作？")) return;
    setActing(post.id);
    var ep = action === "approve" ? "/review/approve" : "/review/reject";
    var body = action === "reject" ? { reason: window.prompt("拒绝原因（可选）", "不符合社区规范") || "不符合社区规范" } : {};
    apiPost("/api/admin/posts/" + post.id + ep, body).then(function (d) {
      setMsg({ type: "success", text: d.message || "操作成功" });
      fetchReviews();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(null); });
  }

  if (loading) return React.createElement(Loader, null);
  return React.createElement("div", null,
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement("div", { style: { display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" } },
      React.createElement(Badge, { type: "warn" }, "待审 " + (stats.pending || posts.length || 0)),
      React.createElement(Badge, { type: "ok" }, "已通过 " + (stats.approved || 0)),
      React.createElement(Badge, { type: "danger" }, "已拒绝 " + (stats.rejected || 0)),
      React.createElement(Btn, { variant: "ghost", onClick: fetchReviews }, "刷新")
    ),
    posts.length === 0 ? React.createElement("div", { className: "empty" }, "暂无待审核帖子") :
    React.createElement("div", { className: "table-wrap" },
      React.createElement("table", null,
        React.createElement("thead", null, React.createElement("tr", null, ["ID", "标题", "作者", "分类", "截止", "预览", "操作"].map(function (h) {
          return React.createElement("th", { key: h }, h);
        }))),
        React.createElement("tbody", null, posts.map(function (p) {
          return React.createElement("tr", { key: p.id },
            React.createElement("td", null, p.id),
            React.createElement("td", { style: { fontWeight: 600 } }, p.title),
            React.createElement("td", null, p.nickname || p.username || "-"),
            React.createElement("td", null, p.category_name || "-"),
            React.createElement("td", null, p.review_deadline ? new Date(p.review_deadline).toLocaleString("zh-CN") : "-"),
            React.createElement("td", { style: { maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, p.content_preview || p.review_reason || "-"),
            React.createElement("td", null,
              React.createElement("div", { style: { display: "flex", gap: 6 } },
                React.createElement(Btn, { variant: "success", disabled: acting === p.id, onClick: function () { processReview(p, "approve"); } }, "通过"),
                React.createElement(Btn, { variant: "danger", disabled: acting === p.id, onClick: function () { processReview(p, "reject"); } }, "拒绝")
              )
            )
          );
        }))
      )
    )
  );
}

function AiModelsTab() {
  var [baseUrl, setBaseUrl] = React.useState("");
  var [apiKey, setApiKey] = React.useState("");
  var [models, setModels] = React.useState([]);
  var [loading, setLoading] = React.useState(false);
  var [msg, setMsg] = React.useState(null);

  function fetchModels() {
    setLoading(true);
    setMsg(null);
    apiPost("/api/admin/moderation/ai-models", { baseUrl: baseUrl, apiKey: apiKey }).then(function (d) {
      setModels(d.models || d.data || []);
      setMsg({ type: "success", text: d.message || ("已加载 " + ((d.models || d.data || []).length) + " 个模型") });
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setLoading(false); });
  }

  var inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid #d7e0ef", borderRadius: 12, fontSize: 14, boxSizing: "border-box" };

  return React.createElement("div", null,
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement("p", { className: "muted" }, "从 AI 提供商拉取可用模型列表，便于在系统设置中选择审核模型。可留空以使用已保存的设置。"),
    React.createElement("div", { style: { display: "grid", gap: 12, marginBottom: 16 } },
      React.createElement("input", { placeholder: "API Base URL（可选）", value: baseUrl, onChange: function (e) { setBaseUrl(e.target.value); }, style: inputStyle }),
      React.createElement("input", { placeholder: "API Key（可选）", type: "password", value: apiKey, onChange: function (e) { setApiKey(e.target.value); }, style: inputStyle }),
      React.createElement(Btn, { variant: "primary", onClick: fetchModels, disabled: loading }, loading ? "拉取中..." : "拉取模型列表")
    ),
    models.length === 0 ? React.createElement("div", { className: "empty" }, "暂无模型") :
    React.createElement("div", { className: "table-wrap" },
      React.createElement("table", null,
        React.createElement("thead", null, React.createElement("tr", null, ["模型 ID", "名称"].map(function (h) { return React.createElement("th", { key: h }, h); }))),
        React.createElement("tbody", null, models.map(function (m, i) {
          var id = typeof m === "string" ? m : (m.id || m.name || "-");
          var name = typeof m === "string" ? m : (m.name || m.id || "-");
          return React.createElement("tr", { key: id + "-" + i },
            React.createElement("td", { className: "mono" }, id),
            React.createElement("td", null, name)
          );
        }))
      )
    )
  );
}

export default function Moderation() {
  var [tab, setTab] = React.useState("reviews");
  var tabs = [
    { key: "reviews", label: "帖子审核" },
    { key: "words", label: "违禁词" },
    { key: "ai", label: "AI 模型" }
  ];

  return React.createElement(Panel, { title: "内容审核", subtitle: "帖子审核队列、违禁词库和 AI 模型管理" },
    React.createElement(TabBar, { tabs: tabs, active: tab, onChange: setTab }),
    tab === "reviews" ? React.createElement(PostReviewsTab, null) : null,
    tab === "words" ? React.createElement(ForbiddenWordsTab, null) : null,
    tab === "ai" ? React.createElement(AiModelsTab, null) : null
  );
}
