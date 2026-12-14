# 薪资记录与工资条计算 {#payroll-the-payslip-is-an-invoice-and-the-server-computes-nothing}

工资条使用 `direction=payroll` 的发票结构。Agent 读取有日期的薪资约定和已核准标准，准备计算。ORYH 校验明细、汇总金额并记录核销。

## 先核对适用标准 {#the-server-computes-nothing}

1. 查询员工当期薪资约定，核对适用地区和期间内的变动。
2. 读取公司制度和当期外部标准。例如 `GET /business-rules?kind=policy&category=external_standard&in_force_on=2026-07-15`。
3. 检查来源、发布人、规则编号、版本和生效区间。标准缺失、过时或相互冲突时暂停计算，请人事核实并发布。不能凭模型记忆补费率。
4. 在相应行的 `notes` 中说明基数、费率、算式和规则版本。每行至少引用 `pay_history_id` 或给出计算说明。零额扣减不写明细，必要时在备注中解释。

服务端不会代选法定费率。通过接口校验后仍应由负责人复核依据。参阅[业务规则版本](business-rules.md)。

## 每人每项薪资约定 {#pay_histories-every-term-of-one-persons-pay}

`pay_histories` 每条记录表示一个人在一个期间内的一项薪资约定。基本工资、津贴、提成、奖金和加班标准可以分别维护。金额型填 `amount`，比例型要有 `rate` 和 `basis`，公式型用 `formula` 保留文字约定。

### 个人约定与公司制度 {#why-these-terms-live-here-rather-than-in-a-business-object}

个人工资和提成比例进入薪资历史，使用薪资专属的读取限制。普通自定义对象有自己的可见范围，不能替代薪资保密检查。共享的薪酬制度和带日期的外部标准放入 `business_rules`。

### 调薪如何衔接 {#a-pay-revision-is-not-editing-a-number}

用 `POST /pay-histories` 从新日期登记同一薪资项时，上一条约定截至前一天。调整底薪不应中断提成。已被工资条引用的约定受到保护，更正应保留历史依据。

## 工资条 {#the-payslip}

应发项为正，扣减项为负。实发额由各项明细加总。例如演示数据只有基本工资 5,000、津贴 200 和经核实的扣减 100，实发应为 5,100。

### 复用发票方向 {#why-direction-gained-a-third-value}

薪资单据的交易对方是员工。它沿用发票审批和核销机制，另加期间、行项目和可见性检查。

### 不允许的写入 {#what-the-payslip-refuses}

同一员工同一个 `period_start` 不能重复开立工资条。不要另填总额，不允许引用他人的薪资约定，不能关联客户、供应商或订单。缺依据、金额为零或符号相反的明细也会被拒绝。

### 行项目的符号 {#the-item-vocabulary-carries-a-sign}

工资、奖金、津贴和提成为正。个人承担的扣减为负。通过 `GET /type-options?family=payroll_item_type` 查看本工作区字典并检查符号。

## 工资条的边界 {#what-the-payslip-does-not-carry}

工资条只列员工本人的应发与扣减。企业承担的部分应在企业费用记录中保留来源和付款依据，不能仅凭工资条计算全部用工成本。

## 发放与核销 {#paying-it-out}

银行批次可用共同的 `reference_no` 关联多笔个人出款。每笔按员工匹配工资条，核对余额和批次总额。错误核销通过反向记录纠正。

## 薪资可见性与授权 {#confidentiality-the-first-gated-read}

| 任务 | 所需身份或权限 |
|---|---|
| 看自己的工资条 | 关联员工后使用 `oryh-payslip` |
| 查他人工资或整个批次 | `payroll.read` |
| 维护个人薪资约定 | `payroll.manage` |
| 开立工资条 | `invoice.manage:payroll` |
| 登记并提交付款 | `payment.record` |
| 推进付款状态 | `payment.advance` |
| 核销到工资条 | `payment.apply` |

发票列表、付款核销和统计也会受薪资可见性影响。出纳等经办人可能看得到尚未核销的员工付款。核销到他人工资条后还有薪资读取限制。工作区自有服务密钥可能读取敏感记录，日常操作使用个人凭据，自动流程另行核对实际授权。

## 完整性复核 {#what-the-integrity-audit-asserts}

按员工和薪资项检查有效期重叠、引用来源、重复工资条、明细符号及净额。复核同一期间的工资条、银行出款和核销是否一致。

## 与 OFBiz 的对应关系 {#mapping-to-ofbiz}

`PayHistory` 对应个人分项薪资历史。`PAYROL_INVOICE` 对应薪资方向发票，`InvoiceItem` 对应应发和扣减明细。工资等级等额外人事资料应另行设计并限制访问。
