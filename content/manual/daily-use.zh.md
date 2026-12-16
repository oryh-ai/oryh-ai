# 日常使用

让 Agent 处理工作，拿到单据编号后核对结果。这里列出 [v2026.12.15.1 公开版的 39 个技能](https://github.com/AIE-enginehub/Oryh/tree/v2026.12.15.1/skills)。个人能拿到哪些技能取决于角色与分发范围，服务端还会逐次校验操作权限。

## 每个人

| 你要什么 | 技能 |
|---|---|
| 「我有什么要办的？」 | `oryh-my-work` |
| 「Oryh 是怎么回事？」「这个权限什么意思？」「这事要不要 admin？」 | `oryh-help` |
| 「周四把 B 会议室订了」 | `oryh-resource-booking` |
| 「我这个月发了多少？」 | `oryh-payslip` |
| 「连接一下」/「我的密钥不好使了」 | `oryh-connect` |
| 让已装技能保持最新 | `oryh-skill-sync` |

最值得先教给人的是 `oryh-my-work`。它从服务端自己的队列回答「我该做什么」—— 什么在等他审批、他提交的什么被退回来了、什么快到期了。支持会话启动钩子的 agent 会在会话开始时自动跑，于是人是被告知的，而不用先想起来问。

## 提交自己的单据

交互式写入默认先预览。请核对单据、明细、金额、推断和目标状态后再确认。只读查询、已明确配置的例外和无人值守流程各有不同的确认要求。

| 单据 | 技能 |
|---|---|
| 工时 | `oryh-timesheet-submit` |
| 报销（会读发票/小票） | `oryh-expense-submit` |
| 请假，以及背后的余额 | `oryh-leave-submit` |
| 采购申请 | `oryh-purchase-submit` |
| 销售报价单 | `oryh-quotation-submit` |
| 销售订单 | `oryh-order-submit` |
| 把线索和商机归到市场活动，看活动产出 | `oryh-crm` |
| 记一次电话或拜访、约一场会议并在开完后记录、归档一封客户邮件 | `oryh-crm` |
| 维护地理区划与销售区域，看一个客户归哪个区域覆盖 | `oryh-master-data` |
| 已确认的订单仓库发不出去 —— 作废重开，新单记着旧单 | `oryh-order-submit` |

输入就是平常说话。「周一到周三做 Globex 对接，每天八小时，周四在面试」就是一张工时单。agent 把它变成字段，然后**把结果读回给你** —— 读回来这一半才是关键，因为结构化的结果是 agent 的理解，只有本人能确认那是不是他的意思。

缺少必填的主数据时，先请负责人核对。报价单也可以按原文保留潜在客户的名称快照。不要擅自换成名称相近的客户或产品。

创建整张工时单和报销单时，可用 `?validate_only=true` 只校验、不保存。对返回 `meta.total` 的分页列表，保留筛选条件并加上 `page=1&size=1` 即可查到权限范围内的总数。

## 审批

| 你要什么 | 技能 |
|---|---|
| 对一份单据审批、驳回或退回 | `oryh-approve` |
| 告诉相关人「有东西动了」 | `approval-notifier` |

`oryh-approve` 记录审批人本人的决定。[自己的 Agent](https://docs.oryh.ai/zh/concepts/flow-runner/#use-your-own-agent) 可以按需或定时读取规则、核对决定并推进单据。也可以选用 [Flow Runner](operations.md#run-the-flow-runner) 来启动这项工作。

## 销售线索

| 你要什么 | 技能 |
|---|---|
| 建市场活动、登记参会人、查看活动成效 | `oryh-campaign` |
| 记线索、推进线索、把成熟线索转成客户和商机；记下谁介绍的、末端客户是谁，成交后一步建项目 | `oryh-crm` |
| 录入天猫、京东等平台订单 —— 按平台单号防重、商品经映射表翻译、没映射的确认一次以后就记住 | `oryh-order-submit` |
| 把整份平台导出批量落成草稿 —— 防重、经映射表翻译、没映射的自动找出最可能的商品，所有建议由人一次确认后才建草稿 | `oryh-channel-order-import` |
| 把平台商品按本工作区自己的规则对到产品目录 —— 规则写在这个技能的 calibration 里，确认过的对应关系记在映射表 | `oryh-product-matching` |

## 采购与库存

| 你要什么 | 技能 |
|---|---|
| 下采购单、维护、按单收货；按物料清单给代工厂提原料建议 | `oryh-purchase-order` |
| 存合同原件与关键条款，然后问"这份合同付款节奏是怎样的"；引用分包所服务的上游协议 | `oryh-contracts` |
| 查库存、盘点、报损和调整，预留货品、准备拣货单 | `oryh-inventory` |
| 销售发货、接收客户退货或采购退回，记录物流并对每张发货单做一次库存过账 | `oryh-shipping` |

采购收货由 `oryh-purchase-order` 办理。同一笔收货不要再用发货单重复入库。

## 项目与预算 {#projects-and-budgets}

| 你要什么 | 技能 |
|---|---|
| 安排里程碑、冻结基线、核对工期与工时偏差 | `oryh-project` |
| 编制月度预算、附理由调整计划、比较承诺与实际发生额 | `oryh-budget` |

## 财务

| 你要什么 | 技能 |
|---|---|
| 给客户开票、登记收款、核销 | `oryh-receivables` |
| 登记供应商开来的票、与采购单核对、付款 | `oryh-payables` |
| 客户预存款与挂账额度 | `oryh-billing-account` |
| 钱在哪、怎么动 —— 银行户与平台账户、流水导入、手续费作为台账事实、一行对一张付款或对整批代发工资 | `oryh-treasury` |
| 登记或冲销借贷平衡的分录，持 `period.close` 时可关账 | `oryh-ledger` |
| 持 `ledger.read` 查看利润表与资产负债表 | `oryh-financial-statements` |

核销是一本账，不是一个状态字段 —— 一张发票不会因为谁把它设成「已付」就付了，它付了是因为有付款被匹配上去。原因见[发票、收付款与核销](../design/receivables-payables.md)和[账户余额](../design/billing-accounts.md)。

## 人事与薪酬

| 你要什么 | 技能 |
|---|---|
| 设定或调整薪酬条款，另有薪资开票权限时可准备工资条 | `oryh-payroll` |
| 看工资 —— 自己的，或持有 `payroll.read` 时看一批 | `oryh-payslip` |

工资是「读也是权限」最锋利的例子：`oryh-payslip` 不需要任何额外授权就能让人看自己的工资条，而看一整批只对工作区明确指定的人开放。见[薪酬](../design/payroll.md)。

## 管理员

| 你要什么 | 技能 |
|---|---|
| 「刚部署好，从哪开始？」 | `oryh-workspace-setup` |
| 「让谢婷能下采购单」 | `oryh-access-admin` |
| 起草、发布、修订、废止一条公司规则 —— 制度、审批流程、数据要求、单据联动 | `oryh-business-rules` |
| 导入和维护主数据 | `oryh-master-data` |
| 把一句流程要求变成工作区配置 | `oryh-skill-author` |
| 从旧系统批量导入历史 | `oryh-data-migration` |
| 记录或查询任何工作区自定义对象 | `oryh-business-object` |
| 汇总一批对象 —— 「这周的现场勘查单」 | `oryh-business-object-summary` |

## 改变它的行为

| 想改什么 | 在哪里改 | 何时验证 |
|---|---|---|
| 待办只列标题和截止日期 | 调整 `oryh-my-work` 的工作区说明（calibration） | 用 `oryh-skill-sync` 同步已安装的技能，开新会话验证。调整分发范围后也要核对同步结果。 |
| 报销获批后直接付款 | 一起检查报销联动规则 `linkage` 和 `oryh-payables` 的工作区说明。两者冲突时先停下核对。 | Agent 下次决策按业务日期和范围读取生效版本。若也改了技能，需另行同步。 |
| 给自定义单据增加复核步骤 | 检查对象类型的生命周期、允许的流转和驱动技能 | 保存定义后，用新旧单据分别验证。 |

草稿不会生效。发布规则无需下载技能，也不会自动启动后台任务。服务端始终检查身份、权限、状态流转和财务约束。详见[业务规则](../design/business-rules.md)。

## 下一步

[管理控制台](administration.md) —— 逐个页面。
