# 用 Claude Code 提交报价，跑通第一条审批流程

**两张报价，都是 100 美元，却交给了不同的人。** 你会亲自提交报价、看到待办、以审批人身份作出决定，再观察为什么此时报价还没变成“已批准”。最后只改公司规则里的一句话，重新提交一张报价。不改代码、驱动技能或订阅。

| 谁在操作 | 使用什么 | 可以查到什么 |
|---|---|---|
| 销售员 | Claude Code 和 `oryh-quotation-submit` | 报价草稿和提交记录 |
| 负责推进流程的人 | **自己的 Agent（推荐）** 或 Flow Runner + Pi | 一条指派给规则所指定员工的待办 |
| 审批人 | 本人的 Agent 和 `oryh-approve` | 审批记录和已完成的待办 |
| 负责推进流程的人 | 沿用之前选定的方式 | 核实审批后更新报价状态，不发给客户 |

想先看效果？可以[无需模型密钥回放两张报价](../concepts/flow-runner.md#offline-replay)。回放用脚本模拟 Agent 决策。下面的实际操作会调用你的模型，可能产生费用。只用虚构数据。

## 1. 单独启动实验环境 {#install}

同一台电脑上准备好 Git、Docker Compose v2 以上版本、Python 3、curl、unzip 和可用的 Claude Code。也可以[接入其他 Agent](../manual/connect-agent.md)。用全新的终端和目录，确保没有同名 Compose 项目。本实验使用[公开库 main 分支](https://github.com/AIE-enginehub/Oryh)和[独立配置](https://github.com/AIE-enginehub/Oryh/blob/main/examples/flow-runner/lab.env)，启动空白公司，使用独立数据卷和本机端口 18080。不要在 Northwind 演示库上操作。

```bash
git clone --depth 1 --branch main https://github.com/AIE-enginehub/Oryh.git oryh-quotation-lab
cd oryh-quotation-lab
cp examples/flow-runner/lab.env .env
docker compose up -d --build --wait
docker compose ps
```

确认 `db`、`api`、`console`、`gateway` 四个服务都健康。自己在终端查看首次启动生成的凭据。**日志、密钥、密码和邀请链接都不要贴给 Agent。**

```bash
docker compose logs api | grep -A6 "standalone workspace created"
```

打开[本机控制台](http://127.0.0.1:18080/)，用 `admin@oryh.local` 登录并修改密码。公司应为 **Quotation Lab**。如果看到 Northwind 或已有报价，请停止。修改 `.env` 不会清空已有数据卷。后面的 Compose 命令都在这个仓库目录里执行。

## 2. 连接 Claude Code，准备几个角色 {#people}

**一个人演练多个角色时**，保留上面的终端，另开终端进入仓库目录。每个角色只需连接一次。先用管理员 `admin`。连接工具会提示你在浏览器中核对设备码，务必用对应角色的账号登录并授权。成功后再启动 `claude`。

```bash
role=admin
mkdir -p "../oryh-lab-$role"
cd "../oryh-lab-$role"
curl -fL http://127.0.0.1:18080/api/v1/connect-skill -o oryh-connect.zip
unzip -n oryh-connect.zip -d .claude/skills
python3 .claude/skills/oryh-connect/scripts/oryh_connect.py
claude
```

各角色使用独立的 [Claude Code 项目目录](https://code.claude.com/docs/en/skills)，避免混用技能包。目录本身不能隔离权限，多人使用时请用不同的系统账号或设备。新开一段对话不会切换身份。每次换角色先问：

> 只使用当前项目 `.claude/skills/` 里的本地 ORYH 技能包。阅读相关 SKILL.md，通过技能自带的请求工具执行 `GET /auth/me`。告诉我公司、邮箱和绑定的员工。如果不是本机 18080 端口的 Quotation Lab，或者身份不符，立即停止。不要展示凭据。

[核实连接](../manual/connect-agent.md#check-the-connection)后，向管理员的 Claude Code 发送：

> 仅在 Quotation Lab 中，使用 oryh-workspace-setup 和 oryh-access-admin，先列出要建的员工、角色和邀请。每个账号绑定自己的员工档案。已有且完全匹配的记录可复用，有冲突先停。等我确认后才创建。不要授予管理员权限或发布规则。
>
> - Alex Seller，seller@example.test：quotation.submit_own。
> - Avery Reviewer，reviewer@example.test：approval.record。
> - Blair Backup，backup@example.test：复用审批人角色。

如果选择**自己的 Agent**，请在上面的请求里再加一行：

> Riley Router，router@example.test：todos.assign、quotation.advance、tenant.act_for_any_employee。这个实验账号可以推进其他员工的报价，但不能代替审批人表态。

核对并确认方案，在[团队与权限](../manual/workspace.md)里检查员工绑定和角色。在本机私下查看邀请链接，分别用不同的浏览器配置文件打开，接受邀请并设置密码。默认不会真的发邮件。

```bash
docker compose logs api | grep -A6 "\[oryh email\]"
```

从仓库目录重复连接命令，把第一行分别改为 `role=seller`、`role=reviewer`、`role=backup`；用自己的 Agent 时再连接 `role=router`。下次使用直接进入相应目录运行 `claude` 即可。

## 3. 发布一条规则，选择一种推进方式 {#choose}

**管理员 → Claude Code：**

> 在 Quotation Lab 中使用 oryh-business-rules，为 builtin / sales_quotation 预览一条今天生效的默认 approval_flow。如已有适用的已发布规则就停止。规则全文是：“Only reviewer@example.test reviews each quotation. Mark it approved only after their explicit approval.” 等我确认后发布，回读规则代码、版本、正文和生效日期。核实审批人账号有效、已关联员工并拥有 approval.record。告诉我用户 ID 和员工 ID。

这句话的意思是：每张报价只交给 reviewer@example.test 审批，明确批准后才可更新状态。确认发布，只有草稿不算生效。保留两个 ID 和规则版本。**以下两条路径只选一条，两张报价都用它。不要对同一队列同时运行两种方式。**

### A. 自己的 Agent（推荐）

不启动 Runner，不配服务密钥，不导入驱动技能，不建订阅。把[推进步骤和请求格式](../concepts/flow-runner.md#use-your-own-agent)以及已核实的身份对应关系交给 Riley 的 Agent，不要在那篇指南里再提交一张报价。后续按本页指令逐步推进。

### B. Flow Runner + Pi

先只完成[配置工作区和模型](../manual/operations.md#run-the-flow-runner)这一步。工作区密钥和模型密钥分别放在两个私有文件里，实验库的 `.env` 只追加文件路径、`ORYH_RUNNER_PI_BINARY=pi`、提供商和模型。回到 Compose 终端，替换下面的工作区 **ID**，不是密钥：

```bash
export TENANT_ID='<workspace id from first boot>'
docker compose exec api mkdir -p /tmp/oryh-lab-driver
docker compose cp ./examples/flow-runner/example-quotation-approval-flow/. api:/tmp/oryh-lab-driver/
docker compose exec api python scripts/import_skill.py /tmp/oryh-lab-driver --tenant-id "$TENANT_ID"
docker compose exec api python scripts/sync_tenant_defaults.py
docker compose --profile flow-runner build flow-runner
```

在**流程 Agent** 里确认只有一条启用的 `sales_quotation` 订阅，筛选条件为 `status=submitted`，驱动为 `example-quotation-approval-flow`。先不要启动常驻服务，便于观察每一步。下文每次说**运行一轮**，就执行：

```bash
docker compose --profile flow-runner run --rm --no-deps flow-runner python -m flow_runner --once
```

## 4. 用 Claude Code 提交报价 {#submit}

**销售员 → Claude Code：**

> 在 Quotation Lab 中使用 oryh-quotation-submit，先检查这笔业务是否已有草稿或提交记录。预览一张标题严格为“Flow Runner lab”的报价单。客户为 Lab Customer，商品按自由文本填写 Lab kit，数量 1，单价 100 美元，今天报价，有效期 30 天，没有其他调整。不新增主数据，先不保存、不提交、不发送。

核对总额 **100 美元**，再说：

> 只保存一张草稿。回读 ID、单号、客户、商品、数量、总额和状态。等我确认。

看过草稿后再说：

> 只提交一次刚才这张草稿，回读单据状态和审批记录。不要审批、派单或发给客户。

记下这张报价单的 **ID**，下文称为 Q1。此时状态应为 `submitted`，第 1 轮第 1 步有一条提交记录，还没有待办。如果已有待办，请先检查是否有其他程序在处理。

## 5. 看一句规则如何变成待办 {#route}

**A．流程账号 Riley：** 把 `<id>` 换成 Q1 的实际 ID，先问：

> 读取报价单 `<id>`、审批历史、全部待办和今天生效的规则。引用决定下一步由谁处理的原文，列出拟指派的员工、规则代码和版本。只读，不要修改任何数据。

核对后再说：

> 重新核对事实。仅当首次提交且没有任何待办和审批决定时，为已核实的员工创建一条审批待办。将规则代码、版本、第 1 轮第 2 步记入待办元数据。回读待办 ID 和接收人，不改报价。有歧义就停止。

**B．Flow Runner：** [运行一轮](#choose)。调度器找出已提交且没有未完成待办的报价。Pi 按[驱动技能](https://github.com/AIE-enginehub/Oryh/blob/main/examples/flow-runner/example-quotation-approval-flow/SKILL.md)读取生效规则，按原文中的邮箱找到有效审批人和对应员工，再创建待办。检查 `adapter=pi`；`stub` 模式不能派单。

**两种方式都要验证：** 再做一次只读检查，或再运行一轮。Avery 应当只有**一条**未完成的审批待办，报价仍是 `submitted`。如果不符，先[查记录](#evidence)，不要盲目重试。

## 6. 审批人作决定，Agent 再推进状态 {#approve}

**审批人 → Claude Code**，确认当前是 Avery 本人：

> 用 oryh-approve 找到我对报价单 `<id>` 的未完成审批待办。展示报价、金额、适用规则、待办 ID、轮次和步骤。先不要替我决定。

核对人、单、金额后再确认：

> 我批准这张报价。针对刚才的待办只记录一次我的决定，回读审批记录和待办。不要修改报价状态或发给客户。

此时待办是 `completed`，报价却**仍是已提交**。接下来：

- **A．流程账号 Riley：**“重新读取这张报价、规则、所有待办和决定。核对审批人、规则版本、轮次和步骤。如果这条审批记录满足全部条件，请先解释原因，等我确认。” 核对后仅授权[将状态推进到 approved](../concepts/flow-runner.md#use-your-own-agent)。只关闭待办不能证明已经批准。
- **B．Flow Runner：** 再运行一轮。待办关闭后，报价重新进入待处理队列。Agent 核实审批决定，再推进状态。

**销售员**按 ID 查询，应该看到 `approved`，而不是 `sent`。

## 7. 只改规则，不改技能 {#change}

等 Q1 已批准，再让**管理员的 Agent** 操作：

> 对刚才同一条审批流程，预览今天生效的新版本，只把 reviewer@example.test 改为 backup@example.test。核实新审批人的账号、员工绑定和审批权限。展示差异，等我确认后按原代码发布新版本并回读。不改已有待办、技能或订阅。

告诉销售员的 Agent，这是**另一笔独立业务**，不是重试或修订 Q1。沿用标题和金额，[重复第 4 至 6 步](#submit)，记下新报价的 ID，称为 Q2。向流程账号提供更新后的身份对应关系，不要直接指定要派给谁。检查这次是否由 **Blair** 收到待办。第二张由 Blair 本人审批，不能由 Avery 代办。

## 8. 用记录证明规则改变了结果 {#evidence}

将两个占位符换成实际的 ID，交给管理员的 Agent：

> 只读对比报价单 `<Q1>` 和 `<Q2>`。分别列出单号、金额、待办 ID、接收人、待办元数据里的规则代码和版本、对应版本的规则原文、实际审批人、待办状态和报价状态。附记录 ID，标出缺失或重复的记录。不要拿今天的生效版本推断历史规则。

| 全新实验库的预期结果 | Q1 | Q2 |
|---|---|---|
| 金额 | 100 美元 | 100 美元 |
| 同一规则代码下的版本 | v1 | v2 |
| 唯一待办的接收人 | Avery | Blair |
| 审批决定的记录者 | Avery 本人的用户账号 | Blair 本人的用户账号 |
| 待办 / 报价状态 | completed / approved | completed / approved |

想核对 Agent 的回答，按以下接口逐项检查，路径相对 `/api/v1`：

- `GET /sales-quotations/{id}/detail`：核对 `quotation` 和 `approval_records`。
- `GET /todos?entity_type=sales_quotation&entity_id={id}`：核对 `employee_id`、`metadata.rule_code`、`metadata.rule_version`。待办的 `completed_by` 和审批记录的 `approver_id` 应指向同一位审批人的用户账号。
- `GET /business-rules?entity_kind=builtin&object_type=sales_quotation`：按代码和版本找原文，包括被替代的版本。只按今天的生效日期查，可能看不到第一版。
- **仅限 Runner**：`GET /flow-runs?entity_type=sales_quotation` 或控制台的**流程 Agent** 能看到何时运行。运行成功不等于派对了人，自己的 Agent 不会自动写入这份日志。

如果结果不符，请先停止写入，检查账号、生效规则、待办和 [Runner 排查表](../concepts/flow-runner.md#change-the-example-safely)。在仓库目录运行 `docker compose stop` 可暂停实验并保留数据。以后可[自行定时启动 Agent](../concepts/flow-runner.md#switch-drivers)，或为实际业务编写驱动技能并[配置常驻 Runner](../manual/operations.md#run-the-flow-runner)。本例只演示首次提交、由一人审批的情形。
