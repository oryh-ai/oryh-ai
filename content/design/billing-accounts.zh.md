# 货币与积分账户 {#billing-accounts-one-shape-for-money-and-for-points}

一个结算账户只能有一个所有人，可以是客户、供应商或员工。所有人、单位类型和单位在创建后固定。一个客户既有人民币预存款又有积分，应分成两个账户。

## 为什么使用同一套结构 {#why-one-table}

| 比较项 | 货币账户 | 积分账户 |
|---|---|---|
| `unit_type` | `currency` | `points` |
| `unit` | 币种代码，如 CNY | 工作区字典 `billing_account_unit` 中的单位 |
| 可否用付款结算 | 可以 | 不可以 |
| 流水是否可以指定 `expires_at` | 不可以 | 可以 |

## 余额来自流水 {#the-balance-is-a-running-sum}

`billing_accounts.balance` 应等于该账户全部 `billing_account_entries` 的合计。开户时的 `opening_balance` 也会形成第一条流水。流水保留来源类型和编号。调整与划拨通过合格的业务单据执行 `POST /business-objects/{id}/post-entries`，同一单据只过账一次。

## 与核销的关系 {#where-it-meets-settlement}

客户把钱预存在公司，使用入向收款。公司给供应商预付款，使用出向付款。核对交易对方和账户所有人，再通过 `POST /payments/{id}/apply` 分配到账户。发票挂到账户后仍需按实际付款核销。

## 额度占用 {#charging-who-carries-a-document-and-what-it-occupies}

可用额 = 余额 + 信用额度 − 已占用额度。余额 300、信用额度 200、占用 120 时，还能使用 380。用 `GET /billing-accounts/{id}/detail` 回查关联订单和发票。

### 订单与发票如何衔接 {#two-shapes-one-mechanism}

订单已在同一账户开票的部分，应从订单剩余占用中扣除，避免同一笔义务被订单和发票同时计算。核销单据时检查是否需要同步更新账户流水。

使用预存款核销发票时，通过 `POST /payments/{deposit_payment_id}/apply` 一次提交两行。第一行从账户释放金额，第二行核销发票。示例中的编号须换成同一个所有人、同一币种的实际记录。

```json
{"lines": [
  {"applied_to_type": "billing_account", "applied_to_id": "account-id", "amount_applied": -100},
  {"applied_to_type": "invoice", "applied_to_id": "invoice-id", "amount_applied": 100}
]}
```

### 如何检查释放 {#release-the-derivation-read-backwards}

付款、撤销或更正后重新读取明细，沿着相关单据核对余额和占用。不能只改发票状态来释放额度。

### 余额边界 {#the-mirror}

发票的核销金额受应收应付总额约束。结算账户的余额下限是负的信用额度，预付或不允许透支的积分账户通常把额度设为零。

## 积分兑换比例 {#the-server-converts-nothing}

兑换比例由工作区规则给出，Agent 同时提交积分数和折扣金额。核对适用日期、商品范围和舍入规则，保留依据。

## 订单抵扣与退回 {#redeeming-points-on-an-order}

- `POST /sales-orders/{id}/redeem-points` 同时登记扣减积分和对应订单折扣。开票引用同一笔来源，不再扣一次积分。
- `GET /sales-orders/{id}/points-redemptions` 核对已用、已退、未退积分和折扣。
- `POST /sales-orders/{id}/restore-points` 关联原兑换记录，确认是否移除折扣以及退回批次的有效期。

## 积分到期 {#expiry-facts-and-a-queue}

`GET /billing-accounts/{id}/expiring` 返回待处理批次。`expiring_amount` 是批次合计，不能直接当作应扣积分。系统没有记录每笔兑换消耗哪个批次。Agent 需按公司约定的消耗顺序计算剩余可失效数量。核对后通过 `POST /billing-accounts/{id}/expire` 登记并关联原批次。自动处理需要另配执行流程。

## 权限 {#capabilities}

查阅用 `billing_account.read`，开户和维护信用额度用 `billing_account.manage`。过账可按 `billing_account.post:currency` 和 `billing_account.post:points` 分开授权。付款核销还需相应的付款权限。

## 模型边界 {#deliberately-out-of-scope}

账户不支持多个共同所有人。付款条款保留在单据中。系统不自动换算货币和积分，也不预设会员等级。继续阅读[应收应付设计](receivables-payables.md)。
