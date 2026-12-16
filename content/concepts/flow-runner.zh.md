# Flow Runner：从提交到审批

销售员提交报价后关闭了对话，第二天主管才批准。谁来接手？**Flow Runner** 是可选的后台服务。它定期检查哪些单据需要处理，有工作时才启动新的 Agent 会话。Agent 通过 ORYH 里的记录还原进度，不依赖昨天的聊天记录。

## 先看一次完整回放

在 [GitHub 公开库 main 分支](https://github.com/AIE-enginehub/Oryh) 的根目录，用 [uv](https://docs.astral.sh/uv/) 运行：

```bash
uv run --extra dev pytest -q -s tests/test_example_quotation_flow.py
```

[这个测试](https://github.com/AIE-enginehub/Oryh/blob/main/tests/test_example_quotation_flow.py)会导入[报价驱动技能](https://github.com/AIE-enginehub/Oryh/blob/main/examples/flow-runner/example-quotation-approval-flow/SKILL.md)，下载服务账号的技能包，取出示例里的两份请求体，实际调用 API。它使用真实调度器、临时 SQLite 数据库和测试审批人，**用脚本模拟模型的两次决策**。不需要 Docker 或密钥，也不连接你的工作区。它验证的是各环节能否衔接，不评测模型能否正确理解指令。

| 操作 | 报价状态 | 应该看到什么 |
|---|---|---|
| 尚无生效规则 | `submitted` | 不启动 Agent |
| 发布规则后首次检查 | `submitted` | 指定员工收到一条审批待办 |
| 再检查一次 | `submitted` | 仍然只有这一条待办，不再调用模型 |
| 审批人批准 | `submitted` | 新增审批记录，审批人的待办已完成 |
| 下一次检查 | `approved` | 驱动技能核对决定后更新状态，没有向客户发送报价 |

中间三行的单据状态相同。**状态表示单据所处的生命周期阶段；审批记录说明谁做过什么，未完成的待办说明现在轮到谁。** 单独关闭待办不能证明有人批准了报价。

## 什么情况下会启动 Agent？

1. **读取订阅。** [调度器](https://github.com/AIE-enginehub/Oryh/blob/main/flow_runner/dispatcher.py)调用 `GET /flow-subscriptions?enabled=true`，读取单据类型、队列接口、筛选条件、驱动技能和检查间隔。尚未到期或已暂停的订阅会跳过。这里的接口均以 `/api/v1` 为前缀，Runner 不遍历数据库表。
2. **检查规则和队列。** 先查该对象在当前业务日期有没有生效的 `approval_flow`，再按订阅条件加上 `without_open_todo=true` 统计待处理数量。标准报价的请求是 `GET /sales-quotations?status=submitted&without_open_todo=true&page=1&size=1`。没有规则或队列为空，就不调用模型。
3. **运行驱动技能。** Runner 把技能、筛选条件、数量和本轮上限交给 Pi。Agent 再按技能指引查询具体单据和关联记录。[工作区规则](rules.md)决定谁审批（`approval_flow`）、核对什么（`data_rule`）、之后有哪些联动（`linkage`）。API 负责校验权限、引用关系和状态变更是否合法。
4. **核对结果。** Runner 记录每次运行，重新统计队列，检查新增的审批记录和待办。数量变化不代表分派正确。除了 `GET /flow-runs`，还要核对单据、接收人和审批记录。

Compose 默认每轮结束后等待约 30 秒，默认订阅每 5 分钟检查一次，一次最多处理 10 张单据。教学示例每次只处理一张。这里的定时轮询并不代表支持任意日报任务，也不监听每一次数据库变更。

## 不止审批：从销售订单到发货单

假设企业发布了联动规则：*订单确认后，准备发货单，通知仓库安排发货。* 在确认订单的这一轮，具备权限的订单驱动技能可以调用 `POST /shipments`，带上来源订单 ID 和明细生成发货单草稿，再给仓库创建引用草稿的待办。预留库存需要明确规则和库存位置。拣货单要指定从哪里取货，通常由仓库 Agent 创建。**生成草稿不代表已经拣货、发货或扣减库存。**

联动规则本身**不是触发器**。直接导入一张 `confirmed` 订单，不会单独唤醒只检查 `submitted` 的订阅。重试前先按来源订单查已有发货单和待办，避免重复创建。另见[一张订单，两个仓库](../scenarios/sales.md)。下方的报价示例不会生成发货单。

## 用 Pi 实际运行示例 {#run-with-pi}

请使用**全新、可丢弃的自托管工作区**。示例默认不安装，不适合直接接管生产审批。托管版驱动技能另行维护。自托管服务密钥权限很大，技能里的文字不能代替权限控制。只使用虚构数据；模型提供商会收到上下文，调用可能产生费用。

### 1. 准备空白工作区

从公开库 `main` 获取示例和测试，旧版标签可能不包含它们。按[安装指南](../manual/install.md)启动四个核心服务，**首次启动前**设置 `ORYH_STANDALONE_SEED_SAMPLE=false`，使用独立的 Compose 项目和空闲端口。不要为了试验覆盖 Northwind 已有的折扣规则。

按[工作区设置](../manual/workspace.md)创建销售员和审批人两份员工档案。邀请 `reviewer@example.test`，绑定审批人的员工档案，确保角色拥有 `approval.record`，通过本地控制台邮件后端的邀请链接接受邀请。销售员和审批人必须是不同的人。由管理员为 `builtin` / `sales_quotation` 发布以下唯一一条当天生效的**审批流程**，不要添加其他适用规则：

> Only reviewer@example.test reviews each quotation. Mark it approved only after their explicit approval.

意思是：每张报价只交给这个账号审批，明确批准后才允许将状态更新为 `approved`。

### 2. 导入一次

先确认没有现有的报价驱动技能和订阅。在仓库根目录执行，先把占位符替换为[首次启动时的工作区 ID](../manual/first-boot.md)。

```bash
export TENANT_ID='<workspace id from first boot>'
docker compose exec api mkdir -p /tmp/oryh-lab-driver
docker compose cp ./examples/flow-runner/example-quotation-approval-flow/. api:/tmp/oryh-lab-driver/
docker compose exec api python scripts/import_skill.py /tmp/oryh-lab-driver --tenant-id "$TENANT_ID"
docker compose exec api python scripts/sync_tenant_defaults.py
```

在**设置与自动化 → 流程 Agent** 中核对 `sales_quotation`、`example-quotation-approval-flow`、`enabled=true` 和 `status=submitted`。导入会注册自定义技能，同步只会为匹配推进权限（此处是 `quotation.advance`）的单据补齐缺失的默认订阅，不会替换已有驱动。若订阅指向其他技能，请停止实验。

### 3. 每次只运行一轮

按[配置指南](../manual/operations.md#run-the-flow-runner)将工作区服务密钥和模型密钥分别放到两个私有文件，设置 `ORYH_RUNNER_PI_BINARY=pi` 并选择模型。用 `docker compose --profile flow-runner build flow-runner` 构建镜像，或者拉取已配置的预构建镜像。先不要启动常驻 Runner。

用销售员的 Agent 或测试管理员为销售员创建一张标题严格为 **Flow Runner lab** 的报价单，添加一行 Lab kit，数量 1，单价 100。保存并提交，不能只预览。确保只有这一张报价处于已提交状态，然后执行：

```bash
docker compose --profile flow-runner run --rm --no-deps flow-runner python -m flow_runner --once
```

- 查看审批人的**待办**，应只有一条。再次执行同一命令，不应增加第二条。
- 以**审批人本人**身份使用 `oryh-approve` 批准这条待办。API 同时记录审批决定并完成该待办。不要手动关闭待办，也不要用服务密钥代替审批人表态。
- 再执行一次上方命令。核对审批记录、待办归属和完成状态，以及报价状态 `approved`。技能不会把报价发给客户。实验到此为止，保留与真实业务的隔离。

## 怎样扩展示例

审批人的身份写在规则里，不写进技能。示例只处理首次提交、无条件交给一人审批的情形。若要[按折扣分流](../customization/approvals.md)，请另写驱动技能，处理退回、重新提交等情况，并为每条分支准备测试。技能应有独立名称、匹配的推进权限和明确的停止条件。不要让两个驱动同时处理同一批单据。

| 现象 | 检查项 |
|---|---|
| 没有运行 | 订阅是否启用、是否到期或暂停、规则是否生效、筛选条件是否匹配 |
| 有运行但无变化 | `adapter=stub` 只轮询。核对实际安装的技能、模型权限和运行错误 |
| 待办一直未完成 | 审批人登录账号是否绑定正确员工，是否拥有 `approval.record` |
| 连续失败 | 默认连续三次未取得进展可能暂停订阅。先修复原因，再[解除暂停](../manual/administration.md) |

[为什么还需要一个 Flow Runner](../writing/07-why-we-need-a-flow-runner.md) ·
[系统架构](../reference/architecture.md) ·
[调用 Agent 的代码](https://github.com/AIE-enginehub/Oryh/blob/main/flow_runner/adapter.py)
