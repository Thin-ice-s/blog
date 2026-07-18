import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import { apiGet, apiPost } from "../shared/api_new";
import Loader from "../components/Loader";

var inputStyle = { width: "100%", padding: "10px 12px", border: "1px solid #d7e0ef", borderRadius: 12, fontSize: 14, boxSizing: "border-box", font: "inherit" };
var labelStyle = { fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 6 };

export default function Users() {
  var [users, setUsers] = React.useState([]);
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [q, setQ] = React.useState("");
  var [roleFilter, setRoleFilter] = React.useState("all");
  var [statusFilter, setStatusFilter] = React.useState("all");
  var [idLookup, setIdLookup] = React.useState("");
  var [detail, setDetail] = React.useState(null);
  var [detailLoading, setDetailLoading] = React.useState(false);
  var [acting, setActing] = React.useState(false);

  // detail form fields
  var [noticeContent, setNoticeContent] = React.useState("");
  var [newExp, setNewExp] = React.useState("");
  var [newBalance, setNewBalance] = React.useState("");
  var [newPassword, setNewPassword] = React.useState("");
  var [newSecQ, setNewSecQ] = React.useState("");
  var [newSecA, setNewSecA] = React.useState("");
  var [banMinutes, setBanMinutes] = React.useState("");
  var [banReason, setBanReason] = React.useState("");
  var [loginReason, setLoginReason] = React.useState("");

  function fetchUsers() {
    setLoading(true);
    apiGet("/api/admin/users?limit=200").then(function (d) {
      setUsers(d.users || []);
    }).catch(function (e) {
      var inj = typeof window !== "undefined" ? window.__APP_DATA__ : null;
      if (inj && inj.users) setUsers(inj.users);
      else setMsg({ type: "error", text: e.message });
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchUsers(); }, []);

  function showDetail(id) {
    setDetailLoading(true);
    apiGet("/api/admin/users/" + id + "/detail").then(function (d) {
      setDetail(d);
      var u = d.user || {};
      setNoticeContent("");
      setNewExp(u.exp != null ? String(u.exp) : "");
      setNewBalance(u.balance_points != null ? String(u.balance_points) : "");
      setNewPassword("");
      setNewSecQ(u.security_question || "");
      setNewSecA("");
      setBanMinutes("");
      setBanReason("");
      setLoginReason("");
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message });
    }).then(function () { setDetailLoading(false); });
  }

  function run(promiseFactory, okText) {
    setActing(true);
    Promise.resolve().then(promiseFactory).then(function (d) {
      setMsg({ type: "success", text: (d && d.message) || okText || "操作成功" });
      if (detail && detail.user) showDetail(detail.user.id);
      fetchUsers();
    }).catch(function (e) {
      setMsg({ type: "error", text: e.message || "操作失败" });
    }).then(function () { setActing(false); });
  }

  function post(ep, body) {
    return apiPost(ep, body || {});
  }

  var u = detail && detail.user ? detail.user : null;
  var stats = detail && detail.stats ? detail.stats : {};
  var banInfo = detail && detail.restriction && detail.restriction.activeBan ? detail.restriction.activeBan : null;
  var expLogs = detail && detail.expLogs ? detail.expLogs : [];
  var balanceLogs = detail && detail.balanceLogs ? detail.balanceLogs : [];

  var filtered = users.filter(function (row) {
    if (roleFilter !== "all" && row.role !== roleFilter) return false;
    if (statusFilter !== "all" && row.status !== statusFilter) return false;
    if (!q) return true;
    var kw = q.toLowerCase();
    return String(row.id).includes(kw) ||
      String(row.username || "").toLowerCase().includes(kw) ||
      String(row.nickname || "").toLowerCase().includes(kw) ||
      String(row.email || "").toLowerCase().includes(kw);
  });

  function focusById() {
    var id = idLookup.trim();
    if (!id) return;
    showDetail(Number(id));
  }

  function renderLogs(logs, changeKey) {
    if (!logs || !logs.length) return React.createElement("div", { style: { color: "#94a3b8", fontSize: 13 } }, "暂无记录");
    return logs.map(function (l, i) {
      var ch = Number(l[changeKey] || 0);
      return React.createElement("div", { key: i, style: { display: "flex", justifyContent: "space-between", gap: 8, padding: "8px 10px", background: "#fafcff", borderRadius: 8, fontSize: 12, marginBottom: 4 } },
        React.createElement("div", null,
          React.createElement("div", null, l.description || l.action || "-"),
          React.createElement("div", { style: { color: "#94a3b8" } }, l.created_at ? new Date(l.created_at).toLocaleString("zh-CN") : "")
        ),
        React.createElement("span", { style: { color: ch >= 0 ? "#047857" : "#b91c1c", fontWeight: 700, whiteSpace: "nowrap" } }, (ch >= 0 ? "+" : "") + ch)
      );
    });
  }

  if (detail) {
    return React.createElement("div", { style: { display: "grid", gap: 18 } },
      msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
      React.createElement(Panel, {
        title: "用户详情",
        subtitle: u ? ((u.nickname || u.username) + " · #" + u.id) : "加载中",
        actions: React.createElement(Btn, { variant: "ghost", onClick: function () { setDetail(null); } }, "返回列表")
      },
        detailLoading || !u ? React.createElement(Loader, null) : React.createElement("div", { style: { display: "grid", gap: 16 } },
          React.createElement("div", { style: { display: "flex", gap: 16, alignItems: "center", padding: 16, background: "#fafcff", border: "1px solid #e5edf7", borderRadius: 16 } },
            React.createElement("div", { style: { width: 56, height: 56, borderRadius: 999, background: "linear-gradient(135deg,#667eea,#4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 20, overflow: "hidden", flexShrink: 0 } },
              u.avatar ? React.createElement("img", { src: u.avatar, alt: "", style: { width: "100%", height: "100%", objectFit: "cover" } }) : (u.nickname || u.username || "U").charAt(0).toUpperCase()
            ),
            React.createElement("div", { style: { flex: 1 } },
              React.createElement("h3", { style: { margin: 0 } }, (u.nickname || u.username) + " (#" + u.id + ")"),
              React.createElement("div", { style: { fontSize: 13, color: "#64748b", marginTop: 4 } }, "@" + (u.username || "-") + " · " + (u.email || "-") + " · Lv." + (u.level || 0))
            ),
            React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
              React.createElement(Badge, { type: "info" }, u.role === "admin" ? "管理员" : u.role === "moderator" ? "版主" : "用户"),
              React.createElement(Badge, { type: u.status === "active" ? "ok" : u.status === "banned" ? "danger" : "warn" }, u.status === "active" ? "正常" : u.status === "banned" ? "小黑屋" : "禁用登录"),
              u.is_vip ? React.createElement(Badge, { type: "ok" }, "VIP") : null
            )
          ),

          React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", gap: 10 } },
            [["帖子", stats.posts], ["评论", stats.comments], ["关注者", stats.followers], ["关注中", stats.following], ["经验", u.exp], ["充值积分", u.balance_points], ["原币", u.original_coins]].map(function (pair) {
              return React.createElement("div", { key: pair[0], style: { padding: "12px 14px", background: "#eef2ff", borderRadius: 12 } },
                React.createElement("div", { style: { fontSize: 12, color: "#64748b" } }, pair[0]),
                React.createElement("div", { style: { fontSize: 20, fontWeight: 800 } }, pair[1] != null ? pair[1] : 0)
              );
            })
          ),

          React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16 } },
            React.createElement("div", { style: { display: "grid", gap: 14 } },
              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "资料信息"),
                React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 13 } },
                  React.createElement("div", null, React.createElement("strong", null, "用户名："), u.username),
                  React.createElement("div", null, React.createElement("strong", null, "昵称："), u.nickname || "-"),
                  React.createElement("div", null, React.createElement("strong", null, "邮箱："), u.email || "-"),
                  React.createElement("div", null, React.createElement("strong", null, "角色："), u.role),
                  React.createElement("div", null, React.createElement("strong", null, "注册时间："), u.created_at ? new Date(u.created_at).toLocaleString("zh-CN") : "-"),
                  React.createElement("div", null, React.createElement("strong", null, "VIP 到期："), u.vip_expires_at ? new Date(u.vip_expires_at).toLocaleString("zh-CN") : "-"),
                  React.createElement("div", { style: { gridColumn: "1/-1" } }, React.createElement("strong", null, "简介："), u.bio || "-"),
                  React.createElement("div", { style: { gridColumn: "1/-1" } }, React.createElement("strong", null, "密保问题："), u.security_question || "-")
                )
              ),

              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "限制状态"),
                banInfo ? React.createElement("div", { style: { padding: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12, marginBottom: 10, fontSize: 13 } },
                  React.createElement("strong", { style: { color: "#b91c1c" } }, "小黑屋中"), " · 原因：", banInfo.reason || "-",
                  banInfo.expires_at ? " · 到期：" + new Date(banInfo.expires_at).toLocaleString("zh-CN") : " · 永久"
                ) : React.createElement("div", { style: { color: "#64748b", fontSize: 13, marginBottom: 10 } }, "当前不在小黑屋"),
                u.login_disabled_reason ? React.createElement("div", { style: { padding: 12, background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 12, fontSize: 13 } },
                  React.createElement("strong", null, "登录已禁用"), " · ", u.login_disabled_reason,
                  u.login_disabled_at ? " · " + new Date(u.login_disabled_at).toLocaleString("zh-CN") : ""
                ) : React.createElement("div", { style: { color: "#64748b", fontSize: 13 } }, "登录状态正常")
              ),

              React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 } },
                React.createElement("div", { className: "section-card", style: { padding: 16 } },
                  React.createElement("h4", { style: { margin: "0 0 10px" } }, "最近经验记录"),
                  renderLogs(expLogs, "exp_change")
                ),
                React.createElement("div", { className: "section-card", style: { padding: 16 } },
                  React.createElement("h4", { style: { margin: "0 0 10px" } }, "最近充值积分记录"),
                  renderLogs(balanceLogs, "point_change")
                )
              )
            ),

            React.createElement("div", { style: { display: "grid", gap: 12 } },
              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "重置密码"),
                React.createElement("label", { style: labelStyle }, "新密码（至少6位）"),
                React.createElement("input", { type: "password", value: newPassword, onChange: function (e) { setNewPassword(e.target.value); }, style: inputStyle }),
                React.createElement("div", { style: { marginTop: 10 } },
                  React.createElement(Btn, { variant: "primary", disabled: acting, onClick: function () {
                    if (!newPassword || newPassword.length < 6) return setMsg({ type: "error", text: "密码至少 6 位" });
                    run(function () { return post("/api/admin/users/" + u.id + "/reset-password", { password: newPassword }); }, "密码已重置");
                  } }, "重置密码")
                )
              ),

              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "重置密保"),
                React.createElement("label", { style: labelStyle }, "密保问题"),
                React.createElement("input", { value: newSecQ, onChange: function (e) { setNewSecQ(e.target.value); }, style: Object.assign({}, inputStyle, { marginBottom: 8 }) }),
                React.createElement("label", { style: labelStyle }, "密保答案"),
                React.createElement("input", { value: newSecA, onChange: function (e) { setNewSecA(e.target.value); }, style: inputStyle }),
                React.createElement("div", { style: { marginTop: 10 } },
                  React.createElement(Btn, { variant: "ghost", disabled: acting, onClick: function () {
                    if (!newSecQ || !newSecA) return setMsg({ type: "error", text: "请填写密保问题和答案" });
                    run(function () { return post("/api/admin/users/" + u.id + "/reset-security", { securityQuestion: newSecQ, securityAnswer: newSecA }); }, "密保已重置");
                  } }, "重置密保")
                )
              ),

              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "设置经验值"),
                React.createElement("input", { type: "number", value: newExp, onChange: function (e) { setNewExp(e.target.value); }, style: inputStyle }),
                React.createElement("div", { style: { marginTop: 10 } },
                  React.createElement(Btn, { variant: "ghost", disabled: acting, onClick: function () {
                    run(function () { return post("/api/admin/users/" + u.id + "/set-exp", { exp: Number(newExp), reason: "管理员设置经验值" }); }, "经验已更新");
                  } }, "设置经验值")
                )
              ),

              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "设置充值积分"),
                React.createElement("input", { type: "number", value: newBalance, onChange: function (e) { setNewBalance(e.target.value); }, style: inputStyle }),
                React.createElement("div", { style: { marginTop: 10 } },
                  React.createElement(Btn, { variant: "ghost", disabled: acting, onClick: function () {
                    run(function () { return post("/api/admin/users/" + u.id + "/set-balance-points", { balance_points: Number(newBalance) }); }, "积分已更新");
                  } }, "设置充值积分")
                )
              ),

              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "VIP / 通知"),
                React.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 } },
                  React.createElement(Btn, { variant: "primary", disabled: acting, onClick: function () {
                    run(function () { return post("/api/admin/users/" + u.id + "/set-vip", { is_vip: true }); }, "已设为 VIP");
                  } }, "设为 VIP"),
                  u.is_vip ? React.createElement(Btn, { variant: "ghost", disabled: acting, onClick: function () {
                    run(function () { return post("/api/admin/users/" + u.id + "/set-vip", { is_vip: false }); }, "已取消 VIP");
                  } }, "取消 VIP") : null
                ),
                React.createElement("label", { style: labelStyle }, "通知内容"),
                React.createElement("textarea", { rows: 3, value: noticeContent, onChange: function (e) { setNoticeContent(e.target.value); }, style: inputStyle }),
                React.createElement("div", { style: { marginTop: 10 } },
                  React.createElement(Btn, { variant: "ghost", disabled: acting, onClick: function () {
                    if (!noticeContent.trim()) return setMsg({ type: "error", text: "请填写通知内容" });
                    run(function () { return post("/api/admin/users/" + u.id + "/notify", { content: noticeContent }); }, "通知已发送");
                  } }, "发送通知")
                )
              ),

              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "小黑屋"),
                React.createElement("label", { style: labelStyle }, "时长（分钟，留空=永久）"),
                React.createElement("input", { type: "number", value: banMinutes, onChange: function (e) { setBanMinutes(e.target.value); }, style: Object.assign({}, inputStyle, { marginBottom: 8 }) }),
                React.createElement("label", { style: labelStyle }, "原因"),
                React.createElement("input", { value: banReason, onChange: function (e) { setBanReason(e.target.value); }, style: inputStyle }),
                React.createElement("div", { style: { marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" } },
                  React.createElement(Btn, { variant: "danger", disabled: acting, onClick: function () {
                    run(function () {
                      return fetch("/api/admin/ban-user/" + u.id, {
                        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ duration: banMinutes, reason: banReason || "管理员操作" })
                      }).then(function (r) { return r.json(); }).then(function (d) {
                        if (!d.success) throw new Error(d.message || "操作失败");
                        return d;
                      });
                    }, "已送入小黑屋");
                  } }, "送入小黑屋"),
                  banInfo ? React.createElement(Btn, { variant: "success", disabled: acting, onClick: function () {
                    run(function () {
                      return fetch("/api/admin/unban-user/" + u.id, { method: "POST", credentials: "include" })
                        .then(function (r) { return r.json(); }).then(function (d) {
                          if (!d.success) throw new Error(d.message || "操作失败");
                          return d;
                        });
                    }, "已解除小黑屋");
                  } }, "解除小黑屋") : null
                )
              ),

              React.createElement("div", { className: "section-card", style: { padding: 16 } },
                React.createElement("h4", { style: { margin: "0 0 12px" } }, "登录控制"),
                React.createElement("label", { style: labelStyle }, "禁用原因"),
                React.createElement("input", { value: loginReason, onChange: function (e) { setLoginReason(e.target.value); }, style: inputStyle }),
                React.createElement("div", { style: { marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" } },
                  React.createElement(Btn, { variant: "danger", disabled: acting, onClick: function () {
                    run(function () { return post("/api/admin/users/" + u.id + "/disable-login", { reason: loginReason || "管理员禁用登录" }); }, "已禁用登录");
                  } }, "禁用登录"),
                  React.createElement(Btn, { variant: "success", disabled: acting, onClick: function () {
                    run(function () { return post("/api/admin/users/" + u.id + "/enable-login", {}); }, "已恢复登录");
                  } }, "恢复登录")
                )
              ),

              React.createElement("div", { className: "section-card", style: { padding: 16, borderColor: "#fecaca" } },
                React.createElement("h4", { style: { margin: "0 0 8px", color: "#b91c1c" } }, "危险操作"),
                React.createElement("p", { style: { margin: "0 0 10px", fontSize: 13, color: "#64748b" } }, "删除用户会清理相关帖子、评论、消息等，且不可恢复。"),
                React.createElement(Btn, { variant: "danger", disabled: acting, onClick: function () {
                  if (!window.confirm("确定彻底删除该用户？此操作无法恢复。")) return;
                  run(function () {
                    return fetch("/api/admin/users/" + u.id, { method: "DELETE", credentials: "include", headers: { "Content-Type": "application/json" } })
                      .then(function (r) { return r.json(); }).then(function (d) {
                        if (!d.success) throw new Error(d.message || "删除失败");
                        setDetail(null);
                        return d;
                      });
                  }, "用户已删除");
                } }, "删除用户")
              )
            )
          )
        )
      )
    );
  }

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, {
      title: "用户管理",
      subtitle: "搜索、筛选并管理用户账号、积分、VIP 与限制状态",
      actions: React.createElement(Btn, { variant: "primary", onClick: fetchUsers }, "刷新")
    },
      React.createElement("div", { style: { display: "flex", gap: 12, marginBottom: 14, flexWrap: "wrap" } },
        React.createElement("input", { placeholder: "搜索用户名、昵称、邮箱或 ID", value: q, onChange: function (e) { setQ(e.target.value); }, style: Object.assign({}, inputStyle, { flex: 2, minWidth: 200 }) }),
        React.createElement("input", { placeholder: "输入 ID 快速定位", value: idLookup, onChange: function (e) { setIdLookup(e.target.value); }, style: Object.assign({}, inputStyle, { width: 160 }) }),
        React.createElement(Btn, { variant: "primary", onClick: focusById }, "快速定位")
      ),
      React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" } },
        [["all", "全部"], ["admin", "管理员"], ["user", "普通用户"]].map(function (item) {
          return React.createElement(Btn, { key: item[0], variant: roleFilter === item[0] ? "primary" : "ghost", onClick: function () { setRoleFilter(item[0]); } }, item[1]);
        }),
        [["all", "全部状态"], ["active", "正常"], ["banned", "封禁"]].map(function (item) {
          return React.createElement(Btn, { key: "s-" + item[0], variant: statusFilter === item[0] ? "primary" : "ghost", onClick: function () { setStatusFilter(item[0]); } }, item[1]);
        })
      ),
      loading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
        React.createElement("table", null,
          React.createElement("thead", null, React.createElement("tr", null, ["ID", "用户名", "昵称", "邮箱", "角色", "VIP", "状态", "等级", "操作"].map(function (h) {
            return React.createElement("th", { key: h }, h);
          }))),
          React.createElement("tbody", null, filtered.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 9, style: { textAlign: "center", padding: 20 } }, "暂无用户")) : filtered.map(function (row) {
            return React.createElement("tr", { key: row.id },
              React.createElement("td", null, row.id),
              React.createElement("td", { style: { fontWeight: 600 } }, row.username),
              React.createElement("td", null, row.nickname || "-"),
              React.createElement("td", null, row.email || "-"),
              React.createElement("td", null, React.createElement(Badge, { type: "info" }, row.role === "admin" ? "管理员" : row.role === "moderator" ? "版主" : "用户")),
              React.createElement("td", null, row.is_vip ? React.createElement(Badge, { type: "ok" }, "VIP") : React.createElement(Badge, { type: "warn" }, "普通")),
              React.createElement("td", null, React.createElement(Badge, { type: row.status === "active" ? "ok" : "danger" }, row.status === "active" ? "正常" : row.status === "banned" ? "封禁" : row.status || "-")),
              React.createElement("td", null, "Lv." + (row.level || 0)),
              React.createElement("td", null, React.createElement(Btn, { variant: "ghost", onClick: function () { showDetail(row.id); } }, "详情"))
            );
          }))
        )
      )
    )
  );
}
