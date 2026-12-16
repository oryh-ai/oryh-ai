# 改一句规则，看看两张报价分别交给谁

**一个账号，一个 Agent，两张 100 美元的报价。** 直接在 Docker 默认演示公司里，让 Agent 提交一张报价，只改规则中的一句话，再为同一件商品提交第二张报价。打开控制台核对谁收到了待办。看到两条待审核记录就完成了实验。

## 1. 只连接一次 {#install}

按照[免构建安装指南](../manual/install.md)启动全新 Docker 实例，保留默认演示数据。在 <http://127.0.0.1:8080/> 用 `admin@oryh.local` 登录并[修改初始密码](../manual/first-boot.md)。确认首页显示 **Northwind Instruments** 和 3 条业务记录。查看示例发票，核对 Cascade Marine Lab 还欠 7,400 美元。

返回首页，点击接入 Agent，按[连接指南](../manual/connect-agent.md)给本机 Codex 或 Claude Code 等客户端安装连接技能。在浏览器里核对设备码并授权。先让 Agent 报出当前公司和账号，不符就停止。全程使用同一个会话，无需第二个用户或 Flow Runner。使用自己的 Agent 可能产生模型费用。

## 2. 提交第一张报价并派单 {#submit}

在首页点击**复制提示词**，粘贴到 Agent 会话里。展开**查看提示词**可读到完整要求和写入字段。核对计划后再确认。只用虚构数据。

- Agent 先以销售员身份回读报价 `NW-ROUTE-1`，客户 Trial Customer，商品 1 件 Trial kit，金额 100 美元。核对后确认提交。
- 同一 Agent 再以流程操作员身份核对提交记录，读取今天生效、名为 `trial` 的报价审批规则，按原文查找对应员工。核对派单方案后确认。Agent 创建一条审核待办，并注明引用的规则代码和版本。执行完点击首页的**刷新**。确认看到 **Avery Reviewer · open**，展开**待办引用的规则**查看 v1 原文和待办 ID。

## 3. 只改审核人 {#change}

把第二条提示词发到同一会话。核对以下差异后再确认发布。规则代码保持为 `approval_flow:builtin:sales_quotation:trial`。

```diff
-For NW-ROUTE-1 and NW-ROUTE-2 only, assign one review task to Avery Reviewer (NW-004).
+For NW-ROUTE-1 and NW-ROUTE-2 only, assign one review task to Blair Backup (NW-005).
```

刷新后，**当前生效规则**应为 v2。第一条待办仍引用 v1。默认审批流程和折扣制度 `SALES-DISC-01` 都保持不变。

## 4. 对照两次实际结果 {#evidence}

复制第三条提示词，确认第二次提交并刷新。点击单号查看报价，在首页并排核对待办。

| 报价单号 | 金额 | 引用规则 | 待审核人 |
|---|---|---|---|
| NW-ROUTE-1 | 100 美元 | trial v1 | Avery Reviewer |
| NW-ROUTE-2 | 100 美元 | trial v2 | Blair Backup |

两张报价都应为 `submitted`。**Agent 读懂这句话，决定派给谁。ORYH 校验权限，保存报价、提交记录、规则版本和待办。** 规则版本由 Agent 在派单时注明。把原文和实际接收人放在一起，就能检查它是否做对了。

Avery 和 Blair 只有员工记录，没有登录账号。到此停止，不代批、不向客户发送。如需体验本人审批和后续状态变更，请进入[可选的多人审批实验](approval-lab.md)。

## 如果结果不同

- **没有实验入口**。请用演示管理员登录全新安装的 v2026.12.16。已有数据库不会补写演示记录。可以停止原项目，换新目录，安装前设置独立的 `COMPOSE_PROJECT_NAME`，保留旧卷。
- **已有报价但没有待办**。先刷新，查看报价状态和关联待办。确认规则后，让 Agent 只补缺失的步骤，避免重复提交。只提交报价不会自动派单。
- **接收人不对或缺少规则**。核对生效原文、待办接收人和元数据中的 `rule_code`、数字 `rule_version`。如有冲突的待办或意外的制度版本，请先停止。

只想查看效果，也可以[对比两档折扣](first-transaction.md)或[回放脚本示例](../concepts/flow-runner.md#offline-replay)。
