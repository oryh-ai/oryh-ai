# 改一句规则，看看两张报价分别交给谁

**一个账号，一个 Agent，两张 100 美元的报价。** 直接在 Docker 默认演示公司里，让 Agent 提交一张报价，只改规则中的一句话，再为同一件商品提交第二张报价。让它查回两条待办，逐一说明按哪一版规则派给了谁。看到两条待审核记录就完成了实验。

## 1. 只连接一次 {#install}

[启动全新的 Docker 演示公司](../manual/install.md)，保留默认数据。已经在 Agent 里看到示例发票了？直接在同一个会话里[提交第一张报价](#submit)。

**先打开本机的 Agent**（例如 Codex 或 Claude Code），把下面这段话粘贴到新会话。等 Agent 给出设备授权链接，再打开浏览器。

```text
连接我的 ORYH 工作区 http://127.0.0.1:8080。按 http://127.0.0.1:8080/connect.md 的说明安装技能，向我展示设备授权链接和设备码，等我确认。连接后核对工作区和账号，查看一张有权访问的未结销售发票。不要修改业务数据。
```

Agent 会读取 `/connect.md`，下载连接助手并给出授权链接和设备码。看到链接后，在启动 Compose 的终端里私下查看初始密码。

```bash
docker compose logs --no-log-prefix api | awk '/^[[:space:]]*password:/ {print $2}'
```

亲自打开 Agent 给出的链接，用 `admin@oryh.local` 登录。核对账号、设备名称和设备码后再授权。请勿把密码、密钥或日志发到对话里。

**回到 Agent 会话。** 全新演示公司的名称应为 **Northwind Instruments**，客户 **Cascade Marine Lab** 的发票 `INV-000001` 还有 **7,400 美元**未结。这一步只读，不修改业务记录。

首次登录后请[更换初始密码](../manual/first-boot.md)。如公司或账号不符，请先停止并[检查连接](../manual/connect-agent.md)。只需一个账号和一个 Agent，无需 Flow Runner。模型用量由你的服务商计费。

## 2. 提交第一张报价并派单 {#submit}

把这段话发给同一个 Agent。核对报价和审核人，分两次确认。

```text
只在本机的 Northwind Instruments 演示公司操作。为 Trial Customer 准备报价 NW-ROUTE-1，商品为 1 件 Trial kit，单价 100 美元。若单号已存在就停下。先让我确认再提交。提交后读取当前生效的 trial 报价审批规则，按原文找到审核人。等我确认派单后创建一条审核待办，注明规则代码和版本。查回这条待办，告诉我收件人、状态和规则版本。不要审批或发送报价。
```

第一条待办应交给 **Avery Reviewer**，状态为 `open`，引用 `trial` v1。

## 3. 只改审核人 {#change}

```text
只改 trial 报价审批规则，把 Avery Reviewer (NW-004) 换成 Blair Backup (NW-005)。给我看这一行的改动，等我确认再发布 v2。查回第一条待办，确认它仍归 Avery。
```

核对以下差异后再确认发布。规则代码保持为 `approval_flow:builtin:sales_quotation:trial`。

```diff
-For NW-ROUTE-1 and NW-ROUTE-2 only, assign one review task to Avery Reviewer (NW-004).
+For NW-ROUTE-1 and NW-ROUTE-2 only, assign one review task to Blair Backup (NW-005).
```

请 Agent 核对当前生效规则为 v2。第一条待办仍引用 v1。默认审批流程和折扣制度 `SALES-DISC-01` 都保持不变。

## 4. 对照两次实际结果 {#evidence}

```text
用同一客户、商品和价格准备 NW-ROUTE-2。沿用上次的查重和确认步骤，提交后重新读取当前生效的 trial 规则再派单。查回两张报价和两条待办，并排列出金额、实际收件人、状态和引用的规则版本。不要审批或发送报价。
```

核对 Agent 从 ORYH 查回的结果。想查看原单时，可以在控制台总览页点击**刷新**，按单号展开待办和引用的规则。

| 报价单号 | 金额 | 引用规则 | 待审核人 |
|---|---|---|---|
| NW-ROUTE-1 | 100 美元 | trial v1 | Avery Reviewer |
| NW-ROUTE-2 | 100 美元 | trial v2 | Blair Backup |

两张报价都应为 `submitted`。**Agent 读懂这句话，决定派给谁。ORYH 校验权限，保存报价、提交记录、规则版本和待办。** 规则版本由 Agent 在派单时注明。把原文和实际接收人放在一起，就能检查它是否做对了。

Avery 和 Blair 只有员工记录，没有登录账号。到此停止，不代批、不向客户发送。如需体验本人审批和后续状态变更，请进入[可选的多人审批实验](approval-lab.md)。

## 如果结果不同

- **没有实验入口**。请用演示管理员登录全新安装的 v2026.12.19。已有数据库不会补写演示记录。可以停止原项目，换新目录，安装前设置独立的 `COMPOSE_PROJECT_NAME`，保留旧卷。
- **已有报价但没有待办**。先刷新，查看报价状态和关联待办。确认规则后，让 Agent 只补缺失的步骤，避免重复提交。只提交报价不会自动派单。
- **接收人不对或缺少规则**。核对生效原文、待办接收人和元数据中的 `rule_code`、数字 `rule_version`。如有冲突的待办或意外的制度版本，请先停止。

只想查看效果，也可以[对比两档折扣](first-transaction.md)或[回放脚本示例](../concepts/flow-runner.md#offline-replay)。
