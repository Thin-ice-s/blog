import React from "react";
import { Panel, Btn, Badge } from "../components/Button";
import Loader from "../components/Loader";
import { apiGet, apiPost } from "../shared/api_new";

export default function InviteCodes() {
  var [codes, setCodes] = React.useState([]);
  var [loading, setLoading] = React.useState(true);
  var [msg, setMsg] = React.useState(null);
  var [genForm, setGenForm] = React.useState({ maxUses: 0, rewardPoints: 10, inviterRewardPoints: 5, inviterId: "" });
  var [acting, setActing] = React.useState(false);

  function fetchCodes() {
    setLoading(true);
    apiGet("/api/admin/invite-codes").then(function (d) {
      setCodes(d.data || d.codes || []);
    }).catch(function (e) {
      setCodes([]);
      setMsg({ type: "error", text: e.message });
    }).then(function () { setLoading(false); });
  }

  React.useEffect(function () { fetchCodes(); }, []);

  function generateCode() {
    setActing(true);
    apiPost("/api/admin/invite-codes/generate", {
      inviterId: genForm.inviterId ? Number(genForm.inviterId) : null,
      maxUses: Number(genForm.maxUses) || 0,
      rewardPoints: Number(genForm.rewardPoints) || 10,
      inviterRewardPoints: Number(genForm.inviterRewardPoints) || 5
    }).then(function (d) {
      setMsg({ type: "success", text: "已生成邀请码：" + (d.code || "") });
      fetchCodes();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); })
      .then(function () { setActing(false); });
  }

  function toggleCode(id) {
    apiPost("/api/admin/invite-codes/" + id + "/toggle", {}).then(function () {
      setMsg({ type: "success", text: "状态已切换" });
      fetchCodes();
    }).catch(function (e) { setMsg({ type: "error", text: e.message }); });
  }

  var inputStyle = { padding: "10px 12px", border: "1px solid #d7e0ef", borderRadius: 12, fontSize: 14, boxSizing: "border-box", width: "100%" };

  return React.createElement("div", { style: { display: "grid", gap: 18 } },
    msg ? React.createElement("div", { className: "alert alert-" + (msg.type === "success" ? "success" : "error") }, msg.text) : null,
    React.createElement(Panel, { title: "邀请码管理", subtitle: "生成和管理注册邀请码，邀请双方可获得积分奖励" },
      React.createElement("div", { style: { marginBottom: 16, padding: 16, border: "1px solid #e5edf7", borderRadius: 16, background: "#fafcff" } },
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr) auto", gap: 12, alignItems: "end" } },
          React.createElement("div", null,
            React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "邀请人用户ID(可选)"),
            React.createElement("input", { type: "number", value: genForm.inviterId, onChange: function (e) { setGenForm(Object.assign({}, genForm, { inviterId: e.target.value })); }, style: inputStyle })
          ),
          React.createElement("div", null,
            React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "最大使用次数(0=无限)"),
            React.createElement("input", { type: "number", min: 0, value: genForm.maxUses, onChange: function (e) { setGenForm(Object.assign({}, genForm, { maxUses: e.target.value })); }, style: inputStyle })
          ),
          React.createElement("div", null,
            React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "被邀请人积分"),
            React.createElement("input", { type: "number", min: 0, value: genForm.rewardPoints, onChange: function (e) { setGenForm(Object.assign({}, genForm, { rewardPoints: e.target.value })); }, style: inputStyle })
          ),
          React.createElement("div", null,
            React.createElement("label", { style: { fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4 } }, "邀请人积分"),
            React.createElement("input", { type: "number", min: 0, value: genForm.inviterRewardPoints, onChange: function (e) { setGenForm(Object.assign({}, genForm, { inviterRewardPoints: e.target.value })); }, style: inputStyle })
          ),
          React.createElement(Btn, { variant: "primary", onClick: generateCode, disabled: acting }, acting ? "生成中..." : "生成邀请码")
        )
      ),
      loading ? React.createElement(Loader, null) : React.createElement("div", { className: "table-wrap" },
        React.createElement("table", null,
          React.createElement("thead", null, React.createElement("tr", null, ["邀请码", "邀请人", "已用/上限", "被邀请奖励", "邀请人奖励", "状态", "操作"].map(function (h) {
            return React.createElement("th", { key: h }, h);
          }))),
          React.createElement("tbody", null, codes.length === 0 ? React.createElement("tr", null, React.createElement("td", { colSpan: 7, style: { textAlign: "center", padding: 20 } }, "暂无邀请码")) : codes.map(function (c) {
            return React.createElement("tr", { key: c.id },
              React.createElement("td", { className: "mono", style: { fontWeight: 700 } }, c.code),
              React.createElement("td", null, c.inviter_name || ("#" + c.inviter_id)),
              React.createElement("td", null, (c.used_count || 0) + " / " + (c.max_uses ? c.max_uses : "∞")),
              React.createElement("td", null, c.reward_points),
              React.createElement("td", null, c.inviter_reward_points),
              React.createElement("td", null, React.createElement(Badge, { type: c.is_active ? "ok" : "warn" }, c.is_active ? "启用" : "停用")),
              React.createElement("td", null, React.createElement(Btn, { variant: "ghost", onClick: function () { toggleCode(c.id); } }, c.is_active ? "停用" : "启用"))
            );
          }))
        )
      )
    )
  );
}
