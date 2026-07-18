import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost } from "../shared/api_new";
import Loader from "../components/Loader";
import StatGrid from "../components/StatGrid";

export default function Dashboard() {
  var [data, setData] = React.useState(null);
  var [activity, setActivity] = React.useState(null);
  var [queues, setQueues] = React.useState(null);
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [fwText, setFwText] = React.useState("");
  var [fwSaving, setFwSaving] = React.useState(false);
  var [acting, setActing] = React.useState(null);

  function load() {
    setLoading(true);
    apiGet("/api/admin/dashboard").then(function (d) {
      setData(d.dashboard || {});
      setActivity(d.activity || { recentPosts: [], recentUsers: [] });
      setQueues(d.queues || { pendingPosts: [], recentReports: [], recentViolations: [], forbiddenWords: [] });
      var words = (d.queues && d.queues.forbiddenWords) || [];
      setFwText(d.forbiddenWordsText || words.map(function (w) { return w.word; }).join(" "));
    }).catch(function (e) {
      // fallback to injected data
      var inj = typeof window !== "undefined" ? window.__APP_DATA__ : null;
      if (inj && inj.dashboard) {
        setData(inj.dashboard);
        setActivity(inj.activity || { recentPosts: [], recentUsers: [] });
        setQueues(inj.queues || {});
        setFwText(((inj.queues && inj.queues.forbiddenWords) || []).map(function (w) { return w.word; }).join(" "));
      } else {
        setMsg({ type: "error", text: e.message });
      }
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { load(); }, []);

  function doPostReview(id, action) {
    if (!window.confirm("确认" + (action === "approve" ? "通过" : "驳回") + "该帖子？")) return;
    setActing("post-" + id);
    var ep = action === "approve" ? "/review/approve" : "/review/reject";
    var body = action === "reject" ? { reason: "管理员驳回" } : {};
    apiPost("/api/admin/posts/" + id + ep, body).then(function (d) {
      setMsg({ type: "success", text: d.message || "操作成功" });
      load();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(null); });
  }

  function handleReport(reportId, action) {
    if (!window.confirm("确认处理该举报？")) return;
    setActing("report-" + reportId);
    var note = window.prompt("可选：填写处理说明", "") || "";
    apiPost("/api/admin/post-reports/" + reportId + "/review", { action: action, adminNote: note }).then(function (d) {
      setMsg({ type: "success", text: d.message || "处理成功" });
      load();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(null); });
  }

  function saveForbiddenWords() {
    setFwSaving(true);
    apiPost("/api/admin/moderation/forbidden-words", { words: fwText }).then(function (d) {
      setMsg({ type: "success", text: d.message || "保存成功" });
      load();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setFwSaving(false); });
  }

  if (loading) {
    return React.createElement(Panel, { title: "仪表盘" }, React.createElement(Loader, null));
  }

  var stats = data || {};
  var act = activity || { recentPosts: [], recentUsers: [] };
  var q = queues || { pendingPosts: [], recentReports: [], recentViolations: [], forbiddenWords: [] };

  var statItems = [
    { label: "用户", value: stats.users || 0 },
    { label: "帖子", value: stats.posts || 0 },
    { label: "评论", value: stats.comments || 0 },
    { label: "浏览量", value: stats.views || 0 },
    { label: "待审核", value: stats.pendingReviews || 0 },
    { label: "已通过", value: stats.approvedReviews || 0 },
    { label: "已拒绝", value: stats.rejectedReviews || 0 },
    { label: "待处理举报", value: stats.reports || 0 },
    { label: "违规帖", value: stats.violations || 0 },
    { label: "违禁词", value: stats.forbiddenWords || 0 }
  ];

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, {
      title: "仪表盘",
      subtitle: "集中展示用户、帖子、审核、举报和违禁词状态。",
      actions: React.createElement(Btn, { variant: "ghost", onClick: load }, "刷新")
    }, React.createElement(StatGrid, { items: statItems })),

    React.createElement(Panel, { title: "帖子审核队列", subtitle: "待审核 " + ((q.pendingPosts || []).length) },
      (q.pendingPosts || []).length === 0
        ? React.createElement("div", { className: "empty" }, "暂无待审核帖子")
        : React.createElement("div", { className: "table-wrap" },
          React.createElement("table", null,
            React.createElement("thead", null, React.createElement("tr", null, ["ID", "标题", "作者", "截止", "操作"].map(function (h) {
              return React.createElement("th", { key: h }, h);
            }))),
            React.createElement("tbody", null, (q.pendingPosts || []).map(function (p) {
              return React.createElement("tr", { key: p.id },
                React.createElement("td", null, p.id),
                React.createElement("td", { style: { fontWeight: 600, maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis" } }, p.title),
                React.createElement("td", null, p.nickname || p.username || "-"),
                React.createElement("td", null, p.review_deadline ? new Date(p.review_deadline).toLocaleString("zh-CN") : "-"),
                React.createElement("td", null,
                  React.createElement("div", { style: { display: "flex", gap: 6 } },
                    React.createElement(Btn, { variant: "success", disabled: acting === "post-" + p.id, onClick: function () { doPostReview(p.id, "approve"); } }, "通过"),
                    React.createElement(Btn, { variant: "danger", disabled: acting === "post-" + p.id, onClick: function () { doPostReview(p.id, "reject"); } }, "拒绝")
                  )
                )
              );
            }))
          )
        )
    ),

    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 } },
      React.createElement(Panel, { title: "举报处理" },
        (q.recentReports || []).length === 0
          ? React.createElement("div", { className: "empty" }, "暂无待处理举报")
          : React.createElement("div", { style: { display: "grid", gap: 10 } }, (q.recentReports || []).slice(0, 8).map(function (r) {
            return React.createElement("div", { key: r.id, style: { padding: 12, border: "1px solid #e5edf7", borderRadius: 12, background: "#fafcff" } },
              React.createElement("div", { style: { fontWeight: 600, marginBottom: 4 } }, r.post_title || ("帖子 #" + r.post_id)),
              React.createElement("div", { style: { fontSize: 13, color: "#64748b", marginBottom: 8 } }, "原因：" + (r.reason || "-")),
              React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
                React.createElement(Btn, { variant: "success", onClick: function () { handleReport(r.id, "hide"); } }, "处理并隐藏"),
                React.createElement(Btn, { variant: "danger", onClick: function () { handleReport(r.id, "delete"); } }, "处理并删除"),
                React.createElement(Btn, { variant: "ghost", onClick: function () { handleReport(r.id, "reject"); } }, "驳回举报")
              )
            );
          }))
      ),
      React.createElement(Panel, { title: "违禁词库", subtitle: "空格或换行分隔，发布时自动检测" },
        React.createElement("textarea", {
          value: fwText,
          onChange: function (e) { setFwText(e.target.value); },
          rows: 8,
          style: { width: "100%", padding: 12, border: "1px solid #d7e0ef", borderRadius: 12, font: "inherit", boxSizing: "border-box", marginBottom: 12 }
        }),
        React.createElement(Btn, { variant: "primary", onClick: saveForbiddenWords, disabled: fwSaving }, fwSaving ? "保存中..." : "保存违禁词")
      )
    ),

    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 } },
      React.createElement(Panel, { title: "最新帖子" },
        React.createElement("div", { className: "table-wrap" },
          React.createElement("table", null,
            React.createElement("thead", null, React.createElement("tr", null, ["标题", "作者", "时间"].map(function (h) { return React.createElement("th", { key: h }, h); }))),
            React.createElement("tbody", null, ((act.recentPosts || []).length ? act.recentPosts : []).slice(0, 8).map(function (p) {
              return React.createElement("tr", { key: p.id },
                React.createElement("td", null, React.createElement("a", { href: "/post/" + p.id, target: "_blank", rel: "noreferrer" }, p.title)),
                React.createElement("td", null, p.nickname || p.username || "-"),
                React.createElement("td", null, p.created_at ? new Date(p.created_at).toLocaleString("zh-CN") : "-")
              );
            }))
          )
        )
      ),
      React.createElement(Panel, { title: "最新用户" },
        React.createElement("div", { className: "table-wrap" },
          React.createElement("table", null,
            React.createElement("thead", null, React.createElement("tr", null, ["用户", "邮箱", "注册时间"].map(function (h) { return React.createElement("th", { key: h }, h); }))),
            React.createElement("tbody", null, ((act.recentUsers || []).length ? act.recentUsers : []).slice(0, 8).map(function (u) {
              return React.createElement("tr", { key: u.id },
                React.createElement("td", null, u.nickname || u.username),
                React.createElement("td", null, u.email || "-"),
                React.createElement("td", null, u.created_at ? new Date(u.created_at).toLocaleString("zh-CN") : "-")
              );
            }))
          )
        )
      )
    )
  );
}
