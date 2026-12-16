# 业务规则的版本和范围 {#business-rules-a-published-rule-of-the-house}

`business_rules` 保存规则原文、作者、发布人、有效日期和可见范围。Agent 按业务日期读取适用版本，服务端检查访问权限和数据一致性。

| 类型 | 解决的问题 | 如何定位 | 谁可以维护 |
|---|---|---|---|
| `policy` | 适用哪项制度或外部标准 | 编号与类别 | `policy.manage` 起草，`policy.publish` 发布 |
| `approval_flow` | 谁来审核 | 实体种类、对象类型、可选名称 | `workflows.publish` |
| `data_rule` | 需要哪些证据 | 同上 | `workflows.publish` |
| `linkage` | 状态变化后还要做什么 | 同上 | `workflows.publish` |

## 为什么按文档保存 {#what-was-copied-from-ofbiz-and-what-was-refused}

规则沿用 OFBiz 内容模型里的版本、批准人和可见性等概念。读一条规则时，正文、适用期间和发布依据应一起返回，才能复核当时的决定。

### 为什么保留完整原文 {#the-term-table-was-built-then-removed}

一句“折扣超过 10% 需审批，赠品除外”同时包含阈值、边界和例外。把数字拆到另一张表容易丢掉上下文。需要机器读取的数字可随原文一起保存。

## 四类规则共用生命周期 {#four-kinds-one-lifecycle}

草稿允许修改。发布后正文冻结，修订时发布下一版。废止会结束适用期并保留历史。后三类规则按 `entity_kind=builtin` 或 `entity_kind=business_object` 再加对象类型定位。将审批路线、提交要求和后续动作分开，填单人就不必从整段审批流程里寻找所需证据。

发布规则不会自动执行规则。可以[让自己的 Agent](https://docs.oryh.ai/zh/concepts/flow-runner/#use-your-own-agent) 按需或定时读取并执行。若选用 [Flow Runner](../manual/operations.md#run-the-flow-runner)，发布同类单据的审批流程可以解除订阅停泊，仍需配置驱动技能并启用订阅。

## 模板草稿 {#seeded-drafts-the-catalog-ships-a-starting-text}

目录里的 `rules/<kind>/<object_type>.md` 提供参考文本。未修改的模板可以随目录更新，工作区已经接管或改写的草稿由工作区维护。草稿不参与执行。演示公司的已发布示例与模板要分开看，新公司自行决定制度编号和分类。

## 按日期选择生效版本 {#status-is-a-marker-the-dates-are-the-truth}

如果第二版从 4 月 1 日开始生效，上一版的 `effective_thru` 应为 3 月 31 日。交接在同一事务中完成。今天显示已替代的第一版，仍可能是 3 月的适用规则。回查 3 月 15 日报销审批路线时可以使用下列请求。

```text
GET /business-rules?kind=approval_flow&entity_kind=builtin&object_type=expense_claim&in_force_on=2026-03-15
```

## 谁能看到 {#the-read-gate}

有编辑或发布权限的人可查相应草稿。已发布的内部制度供工作区成员查看，受限制度按 `required_capability` 或相应管理权限控制。历史版本按编号或日期回查时同样检查权限。无权读取的单条记录可能返回 404，查不到时先核对身份。

## 发布后可以改什么 {#what-publication-freezes-and-what-it-does-not}

改内容要发布新版本。若原文正确但公开范围选错，可由有权限的人通过 `POST /business-rules/{rule_id}/visibility` 调整可见性、所需权限并注明原因。该操作留下变更记录，正文和版本保持不变。

## 结构化数字与正文 {#rules_json-the-same-rules-in-a-machine-shape}

```json
{
  "body": "Escalate discounts above ten percent.",
  "rules_json": {"discount": {"escalate_above_percent": 10}}
}
```

`rules_json` 可选，与正文一起受版本、冻结和权限约束。服务端不解释这些值。发布前要检查数值与原文是否一致，有冲突时请发布人澄清。

## 薪资的外部标准 {#what-this-changes-for-payroll-and-what-it-does-not}

按业务日期查询 `GET /business-rules?kind=policy&category=external_standard&in_force_on=2026-07-15`。核对地区、来源、发布人和版本，把依据与算式记到[工资条](payroll.md)。找不到可靠标准时先询问人事。

## 完整性复核 {#what-the-integrity-audit-asserts}

检查同一范围的版本有无重叠，前后日期能否衔接，发布和废止是否有经办记录。选取生效日前后各一张单据验证规则选择。
