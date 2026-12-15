# 权限、技能与 API {#capabilities-skills-and-the-api-how-they-relate}

技能说明怎样办事。`required_capability` 参与决定技能发给谁。每次调用 API 时，服务端还会检查身份、操作、范围和目标。拿到了技能，执行到某一步仍可能遇到 403。

## 三层检查 {#the-three-layers}

| 层次 | 回答的问题 | 例子 |
|---|---|---|
| 身份和角色 | 谁在操作，有哪些授权 | 用户持有 `payroll.manage`。 |
| 技能分发 | 已启用的技能是否发给此人 | 受众范围内的合资格用户拿到 `oryh-payroll`。 |
| API | 这一步是否允许执行 | 开立工资条还需要 `invoice.manage:payroll`。 |

创建并提交付款需要 `payment.record`，推进付款状态需要 `payment.advance`，核销需要 `payment.apply`。操作被拒绝时交接给相应岗位，不要临时换凭据绕过检查。

### 服务身份 {#the-one-principal-that-carries-grants-without-a-role}

工作区自己的服务密钥可以绕过普通角色检查并接触敏感记录，只应用于可信自动化和恢复。托管流程代理是另一种身份，有固定授权并记录经办来源。自托管版要单独[配置流程代理](../manual/operations.md#run-the-flow-runner)。

## v2026.12.15.1 技能分发条件 {#system-capability-api-skill-map}

下表来自[公开版 39 个技能的声明](https://github.com/AIE-enginehub/Oryh/tree/v2026.12.15.1/skills)。多个备选权限满足其一即可通过该项检查。“无声明”仍需遵守受众、认证和接口要求。公共引导包可在登录前下载。

| 技能 | 声明的分发条件 |
|---|---|
| `approval-notifier` | `todos.assign` |
| `oryh-access-admin` | `users.manage` |
| `oryh-approve` | `approval.record` |
| `oryh-billing-account` | `billing_account.post` |
| `oryh-budget` | `budget.manage` |
| `oryh-business-object` | `business_object.write` |
| `oryh-business-object-summary` | `business_object.summarize` |
| `oryh-business-rules` | `policy.manage` 或 `policy.publish` 或 `workflows.publish` |
| `oryh-campaign` | `campaign.manage` |
| `oryh-channel-order-import` | `order.submit_own` |
| `oryh-connect` | 无声明 |
| `oryh-contracts` | `contract.manage` |
| `oryh-crm` | `crm.own` |
| `oryh-data-migration` | `tenant.act_for_any_employee` |
| `oryh-expense-submit` | `expense.submit_own` |
| `oryh-financial-statements` | `ledger.read` |
| `oryh-help` | 无声明 |
| `oryh-inventory` | `inventory.manage` |
| `oryh-leave-submit` | `leave.submit_own` |
| `oryh-ledger` | `ledger.post` |
| `oryh-master-data` | `master_data.manage` |
| `oryh-my-work` | 无声明 |
| `oryh-order-submit` | `order.submit_own` |
| `oryh-payables` | `invoice.manage:purchase` |
| `oryh-payroll` | `payroll.manage` |
| `oryh-payslip` | 无声明 |
| `oryh-product-matching` | `order.submit_own` |
| `oryh-project` | `project.manage` |
| `oryh-purchase-order` | `purchase_order.manage` |
| `oryh-purchase-submit` | `purchase.submit_own` |
| `oryh-quotation-submit` | `quotation.submit_own` |
| `oryh-receivables` | `invoice.manage:sales` |
| `oryh-resource-booking` | `booking.own` |
| `oryh-shipping` | `shipment.manage` |
| `oryh-skill-author` | `skills.manage` |
| `oryh-skill-sync` | 无声明 |
| `oryh-timesheet-submit` | `timesheet.submit_own` |
| `oryh-treasury` | `fin_account.manage` |
| `oryh-workspace-setup` | `users.manage` |

## 还要单独检查哪些操作

| `/api/v1` 下的操作 | 核对以下权限 |
|---|---|
| `GET /business-objects` | `business_object.read:<type>` 或隐含的读取权限。创建及被分派的记录可能单独可见。 |
| `GET /inventory-items` | `inventory.read` 或包含读取能力的 `shipment.manage` 等权限。库存调整需要 `inventory.manage`。 |
| `POST /shipments/{id}/post-stock` | `shipment.manage`，也包含在 `inventory.manage` 中。重试前核对过账时间。 |
| `POST /purchase-orders/{id}/receive` | `purchase_order.manage`。不要再用物流记录重复入库。 |
| `POST /attachments` | 持有 `expense.submit_own`、`purchase.submit_own`、`purchase_order.manage`、`quotation.submit_own`、`order.submit_own`、任一范围的 `invoice.manage`、`payment.record`、`policy.manage`、`master_data.manage` 或 `contract.manage` 之一即可上传。读取附件请使用所属记录的附件接口。直接访问 `GET /attachments/{id}/content` 需要 `users.manage`。 |
| 起草和发布 `/business-rules` | 制度起草用 `policy.manage`，发布用 `policy.publish`，其余三类用 `workflows.publish`。 |
| `POST /approval-records` | `approval.record` 记录审批决定。另行推进报价状态需要 `quotation.advance`。 |
| `POST /journal-entries` 与 `POST /accounting-periods/close` | 分别需要 `ledger.post` 和 `period.close`，查报表需要 `ledger.read`。 |
| `GET /store-daily-reports` 及对应写入 | `store_report.record` 可读取和记录日报。拥有全部销售订单读取权限的用户也可读取日报。仅有 `order.submit_own` 无法写入日报。 |

个人单据按归属、审批分派或所属类别的 `read_all` 判断可见范围。共享记录按类别检查。汇总技能也受读取范围约束。查看他人工资条需要 `payroll.read`。

## 带范围的权限 {#the-verbscope-grammar}

`business_object.write:site_survey` 只覆盖勘查单。裸动词和 `business_object.write:*` 覆盖所有类型。只有一种类型的授权也可能符合通用技能的分发条件。执行时仍按具体类型检查。仅有 `:sales` 的开票权限无法开采购发票。

## 编写技能 {#authoring-a-skill}

可使用**设置与自动化 → 技能**、技能 API 或 `scripts/import_skill.py`。先设最低权限，再设分发对象。逐步检查查询和写入要求。同步后用目标身份分别验证允许和受限的操作。

## 对照实现 {#where-each-piece-lives}

可查阅[权限定义](https://github.com/AIE-enginehub/Oryh/blob/main/app/core/permissions.py)、[技能分发](https://github.com/AIE-enginehub/Oryh/blob/main/app/services/bundles.py)和[记录可见性](https://github.com/AIE-enginehub/Oryh/blob/main/app/api/visibility.py)。具体部署以该实例的 `/openapi.json` 和实际角色设置为准。

## 相关文档 {#related-docs}

[日常使用](../manual/daily-use.md) · [业务规则](business-rules.md) · [薪资](payroll.md)
