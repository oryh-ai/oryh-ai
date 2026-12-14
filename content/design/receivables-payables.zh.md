# 发票、收付款与核销 {#invoices-payments-and-settlement}

一张 1,000 美元的发票已核销 600 美元，若没有其他调整，余额应为 400 美元。这个数字来自核销记录。收款是否与银行流水匹配、会计是否已经记账，需要分别核对。

## 两类订单，共用发票结构 {#why-one-invoice-table-and-two-order-tables}

销售订单和采购订单有不同的交易对方和履约过程。发票通过 `direction` 区分方向，复用明细、核销和未结金额的计算。工资条也采用发票结构，另有[薪资读取限制](payroll.md)。

## 与 OFBiz 的对应关系 {#what-ofbiz-gave-and-what-was-folded-away}

| OFBiz | ORYH 中的记录 |
|---|---|
| Invoice、InvoiceItem | `invoices`、`invoice_items`，明细可关联订单行 |
| Payment、PaymentApplication | `payments`、`payment_applications` |
| BillingAccount | [结算账户](billing-accounts.md)及流水 |
| AcctgTrans | 总账分录和分录行 |

## 核销对象 {#the-ledgers-target-explicit-foreign-keys-not-a-generic-pair}

调用 `POST /payments/{id}/apply` 时以 `applied_to_type` 和 `applied_to_id` 指明目标。存储层使用具体外键关联发票、报销单、其他支付或结算账户等目标。关联到发票行时仍要检查整张单据的金额上限。

## 建立发票和明细 {#a-document-and-its-lines-are-one-act}

`POST /invoices` 可同时提交 `items`，其中一行失败时整次事务回滚。普通汇总发票可以只给明确的总金额。既无明细又无总金额时会被拒绝。工资条另有明细约束。

## 哪些金额可以改 {#what-may-be-restated-and-when}

离开可编辑状态后，发票总额、税额和币种，以及付款金额和币种会受保护。更正已开票金额时，按实际业务作废重开或开具贷项通知单。

## 从核销记录计算余额 {#settlement-is-not-a-status}

`applied_amount` 是核销流水合计。错误核销用反向记录纠正，原记录和纠正记录都保留。核对 `outstanding_amount` 时同时检查原始金额、贷项和已核销金额，避免只看状态。

## 服务端和 Agent 各自检查什么 {#where-the-line-between-server-and-agent-falls}

服务端防止超额核销、过量冲回、方向不符和跨工作区关联。重复请求使用相同的 `idempotency_key`。Agent 按业务规则判断款项属于哪一方、差异是否可接受以及需要谁确认。

## 采购三单匹配 {#three-way-match}

当发票关联订单时，`GET /invoices/{id}/detail` 中的 `order_match` 给出订购、采购实收与累计开票数量以及偏差。累计开票要看挂在同一订单行的所有发票。对未关联到订单行的明细另行核实。

## 权限 {#capabilities}

| 权限 | 工作 |
|---|---|
| `invoice.read`、`payment.read` | 在授权范围内读取，另受薪资保密规则限制 |
| `invoice.manage:sales`、`invoice.manage:purchase` | 管理相应方向的发票 |
| `invoice.advance` | 推进开票流程 |
| `payment.record` | 登记并提交收付款 |
| `payment.advance` | 推进审批与付款状态 |
| `payment.apply` | 核销 |

## 期初余额 {#opening-balances}

用 `POST /invoices/bulk` 和 `POST /payments/bulk` 分别导入完整的历史发票和收付款，再按历史凭证逐笔匹配。抽查已结清、部分结清和未结清的样本，并按币种核对控制总额。

## 银行对账 {#bank-reconciliation}

银行流水可以匹配一笔收付款，也可以按批次核对多笔工资付款。单列手续费与净额扣费分别核对。对账说明银行发生了什么，核销说明结清了哪张单据。

## 总账与关账 {#deliberately-still-out-of-scope}

开票、收款或核销不会自动生成已过账分录。使用 `oryh-ledger` 应用记账制度，使用 `oryh-financial-statements` 检查报表。

| 任务 | `/api/v1` 下的接口 |
|---|---|
| 查已有分录和漏记来源 | `GET /journal-entries`、`GET /ledger-coverage` |
| 新建分录、复核后将草稿过账 | `POST /journal-entries`、`POST /journal-entries/{id}/post` |
| 查试算平衡、利润表、资产负债表 | `GET /trial-balance`、`GET /income-statement`、`GET /balance-sheet` |
| 关闭已复核月份 | `POST /accounting-periods/close` |

分别检查 `ledger.read`、`ledger.post` 和 `period.close`。服务端校验借贷平衡，阻止向已关闭期间过账。

## 客户对账单

对账单保留生成时的账面数据，用 `GET /customer-statements/{id}/drift` 检查后续变化。实际送达要另行安排，`/send` 只记录发送事实。通过 `/answer` 保存客户回复，重新出具时用 `/supersede` 保留旧版及回复。读取需要 `invoice.read:sales` 和 `payment.read`，维护需要 `invoice.manage:sales`。

## 账龄、贷项与外币

`GET /aging` 按指定日期、往来方、币种和逾期天数计算未结金额。贷项通知单通过 `invoice_kind` 和 `original_invoice_id` 关联原发票。跨币种核销发票或报销单时需明确汇率和目标金额。结算账户和收付款之间的对冲要求币种相同。
