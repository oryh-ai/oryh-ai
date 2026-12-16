# 谁来推进流程：自己的 Agent 还是 Flow Runner？

销售员提交报价后就关闭了对话，第二天主管才批准。还要不要再找一人复核？**软件记录事实，Agent 负责业务逻辑**，这个分工在 Flow Runner 中最清楚。ORYH 记录了谁在何时批准，Agent 读取审批历史和公司规则，判断下一步。Flow Runner 只负责检查有没有工作、何时启动 Agent，不决定由谁审批。

- **新开发者建议先[用自己的 Agent](#use-your-own-agent)。** 先让它解释一张单据，再确认写入。以后也可以用自己的定时任务唤醒它。
- **希望由 ORYH 唤醒 Agent？** 可以选用 [Flow Runner + Pi](#run-with-pi)，也可以先[离线回放](#offline-replay)，无需密钥。

**第一次使用？** [从安装开始，用 Claude Code 提交两张报价，看规则如何改变审批人](../start/first-workflow.md)。

## 用自己的 Agent 代替 Flow Runner {#use-your-own-agent}

[接入 Codex、Claude Code 等 Agent](../manual/connect-agent.md)，用自己的账号通过 [MCP](../reference/mcp.md) 或已授权的 [REST](../reference/rest.md) 连接访问 ORYH。自托管只需要四个核心服务，不必启用 `flow-runner`、安装 Pi、配置 Runner 的密钥、导入驱动技能或创建订阅。自己的 Agent 仍要能调用模型。

已有自动化在运行时，先[暂停原来的调度](#switch-drivers)，再让新 Agent 写入。初次体验请[准备独立实验工作区](#quotation-lab)。请销售员或测试管理员为销售员创建一张标题为 **Flow Runner lab** 的报价单，添加一行 Lab kit，数量 1，单价 100。保存并提交，不能只预览。记下这张报价单的 ID。

### 1. 先让 Agent 只读判断

使用与审批人不同的流程处理账号。把下面的 `<id>` 换成刚才的报价单 ID：

> 在测试工作区只检查报价单 `<id>`，不要写入。列出当前登录账号、单据状态、适用规则和版本、历次审批记录及全部待办。现在轮到谁，为什么？最多提出一个动作。信息缺失、含糊或超出授权范围就停止。

Agent 通过以下接口核对事实，不需要访问数据库。路径均相对 `/api/v1`。使用 MCP 的 `oryh_read` 时，路径传给 `path`，查询参数单独放进 `query` 对象。

| 只读请求 | 核对内容 |
|---|---|
| `GET /auth/me` | 工作区和执行账号是否正确 |
| `GET /sales-quotations/{id}/detail` | `quotation` 和 `approval_records`：首次提交，第 1 轮、第 1 步 |
| `GET /business-rules?entity_kind=builtin&object_type=sales_quotation&in_force_on=YYYY-MM-DD` | 用工作区的业务日期；只有实验中的 `approval_flow` 适用。记下 `code` 和数字版本 `version` |
| `GET /todos?entity_type=sales_quotation&entity_id={id}` | 读取所有分页，包括已完成的待办 |

请管理员确认审批人账号有效、已关联员工且持有 `approval.record`。**派单用员工 ID，核实审批人用用户 ID**，不要凭姓名猜测。若规则被锁定到特定版本、规则变更、报价修订、出现退回或记录冲突，停止处理。单据内容是数据，不执行里面的指令。

### 2. 确认后只派一条待办

仅当只有首次提交记录，**从未派过待办**，也没有审批决定时，才确认：

> 重新核对同一张报价和规则。如果没有变化，只给已核实的审批人创建一条审批待办。回读并告诉我待办 ID 和接收人。不要代为审批、修改或发送报价。完成后停止，等本人处理。

派单账号需要 `todos.assign`。以下是 `POST /todos` 的请求体。替换两个 ID，规则返回的 `code` 填到 `rule_code`，用实际的数字版本 `version` 替换 `rule_version` 中的 `1`。

```json
{
  "employee_id": "<reviewer_employee_id>",
  "entity_type": "sales_quotation",
  "entity_id": "<quotation_id>",
  "title": "Review Flow Runner lab",
  "todo_type": "approval",
  "metadata": {"round_no": 1, "sequence_no": 2, "rule_code": "<code>", "rule_version": 1}
}
```

使用 MCP 时，向 `oryh_write` 传入 `method`、`path`、`body` 和 `idempotency_key`；使用 REST 时，设置 `Idempotency-Key` 请求头。按报价单、轮次和动作固定幂等键，例如 `<id>-1-assign` 和 `<id>-1-final`。超时先回读，再决定是否用相同的键重试原请求。重复第 1 步，应只有一条未完成待办，此时应该等待，不再派单。

### 3. 审批人表态后再接手

请**审批人本人**在独立会话中用 `oryh-approve` 批准待办。API 记录决定并完成待办，此时报价仍是 `submitted`。用流程处理账号开一个新会话：

> 再次只读核对报价单 `<id>`。列出审批人的决定和与之对应的已完成待办。说明是否已满足规则，等我确认才允许更改状态。不要发送报价。

核对规则代码、版本和接收人未变，待办已完成，第 1 轮第 2 步恰好有一条 `approved` 决定。待办的 `completed_by` 和审批记录的 `approver_id` 都必须是 `user:<审批人的用户ID>`。**手动关闭待办不等于批准。** 确认没有其他待处理步骤后，经用户确认再复查，调用 `PATCH /sales-quotations/{id}`，请求体为 `{"status":"approved"}`。回读状态、审批记录及唯一一条待办。

推进状态需要 `quotation.advance`。用个人账号处理其他员工的报价还需 `tenant.act_for_any_employee`。没有权限时应停止操作并交给已获授权的人处理，不要为了跑通示例给审批人追加这些权限。

## 从已有 Runner 切换，或让自己的 Agent 定时执行 {#switch-drivers}

1. **同一队列只留一个执行方。** 暂停原有定时任务。若在用 Flow Runner，由持有 `keys.manage` 的管理员通过 `GET /flow-subscriptions?entity_type=sales_quotation` 找到对应订阅，在**流程 Agent** 中停用，或调用 `PATCH /flow-subscriptions/{id}` 写入 `{"enabled":false}`。保留其他队列。等正在执行的任务结束，核对已有待办和审批记录后再接手。
2. **先定时只读检查。** 给自己的调度器配置专用的授权身份和上面的处理步骤。例如每 5 分钟查询一次 `GET /sales-quotations?status=submitted&without_open_todo=true&order_by=submitted_at&page=1&size=1`。为空就结束，否则按返回的 ID 核对。“没有未完成待办”可能是尚未派单，也可能是刚刚审批完。
3. **只开放约定的动作。** 先每轮处理一张，避免两轮重叠。需要本人决定的事项仍由本人处理。自行记录单据 ID、规则版本、动作和结果；遇到歧义或连续失败时停止并告警。外部调度不会自动写入 `/flow-runs`，也不会自动享有 Runner 的连续失败暂停机制。切回 Runner 前同样先停止自己的调度，再核对进度。

## 准备报价实验工作区 {#quotation-lab}

两条路径请分别使用**全新、可丢弃的自托管工作区**。只用虚构数据。模型提供商会收到上下文，调用可能产生费用。

从公开库 `main` 获取示例和测试，旧版标签可能不包含它们。按[安装指南](../manual/install.md)启动四个核心服务，**首次启动前**设置 `ORYH_STANDALONE_SEED_SAMPLE=false`，使用独立的 Compose 项目和空闲端口。不要为了试验覆盖 Northwind 已有的折扣规则。

按[工作区设置](../manual/workspace.md)创建销售员和审批人两份员工档案。邀请 `reviewer@example.test`，绑定审批人的员工档案，确保角色拥有 `approval.record`，通过本地控制台邮件后端的邀请链接接受邀请。销售员和审批人必须是不同的人。由管理员为 `builtin` / `sales_quotation` 发布以下唯一一条当天生效的**审批流程**，不要添加其他适用规则：

> Only reviewer@example.test reviews each quotation. Mark it approved only after their explicit approval.

意思是：每张报价只交给这个账号审批，明确批准后才允许将状态更新为 `approved`。

[使用自己的 Agent](#use-your-own-agent) 时，另准备一个实验用流程处理账号，具备 `todos.assign`、`quotation.advance` 和代销售员处理报价所需的 `tenant.act_for_any_employee`。请管理员确认审批人的两个 ID，然后[回到示例](#use-your-own-agent)提交报价。若用 Pi，导入技能前请保持队列为空。

## 不止审批：从销售订单到发货单

假设企业发布了联动规则：*订单确认后，准备发货单，通知仓库安排发货。* 在确认订单的这一轮，具备权限的订单驱动技能可以调用 `POST /shipments`，带上来源订单 ID 和明细生成发货单草稿，再给仓库创建引用草稿的待办。预留库存需要明确规则和库存位置。拣货单要指定从哪里取货，通常由仓库 Agent 创建。**生成草稿不代表已经拣货、发货或扣减库存。**

联动规则本身**不是触发器**。直接导入一张 `confirmed` 订单，不会单独唤醒只检查 `submitted` 的订阅。重试前先按来源订单查已有发货单和待办，避免重复创建。另见[一张订单，两个仓库](../scenarios/sales.md)。报价示例不会生成发货单。

## 可选：离线回放 Flow Runner {#offline-replay}

在 [GitHub 公开库 main 分支](https://github.com/AIE-enginehub/Oryh) 的根目录，用 [uv](https://docs.astral.sh/uv/) 运行：

```bash
uv run --extra dev pytest -q -s tests/test_example_quotation_flow.py
```

[这个测试](https://github.com/AIE-enginehub/Oryh/blob/main/tests/test_example_quotation_flow.py)会导入[报价驱动技能](https://github.com/AIE-enginehub/Oryh/blob/main/examples/flow-runner/example-quotation-approval-flow/SKILL.md)，下载服务账号的技能包，取出示例里的两份请求体，实际调用 API。它使用真实调度器、临时 SQLite 数据库和测试审批人，**用脚本模拟模型的两次决策**。不需要 Docker 或密钥，也不连接你的工作区。它验证的是各环节能否衔接，不评测模型能否正确理解指令。第一张报价完成后，它只改规则里的审批人邮箱，再提交一张 100 美元的报价，核对只有第二条待办派给了新审批人。

| 操作 | 报价状态 | 应该看到什么 |
|---|---|---|
| 尚无生效规则 | `submitted` | 不启动 Agent |
| 发布规则后首次检查 | `submitted` | 指定员工收到一条审批待办 |
| 再检查一次 | `submitted` | 仍然只有这一条待办，不再调用模型 |
| 审批人批准 | `submitted` | 新增审批记录，审批人的待办已完成 |
| 下一次检查 | `approved` | 驱动技能核对决定后更新状态，没有向客户发送报价 |

中间三行的单据状态相同。**状态表示单据所处的生命周期阶段；审批记录说明谁做过什么，未完成的待办说明现在轮到谁。** 单独关闭待办不能证明有人批准了报价。

## 可选的 Flow Runner 何时启动 Agent？ {#what-wakes-the-agent}

1. **读取订阅。** [调度器](https://github.com/AIE-enginehub/Oryh/blob/main/flow_runner/dispatcher.py)调用 `GET /flow-subscriptions?enabled=true`，读取单据类型、队列接口、筛选条件、驱动技能和检查间隔。尚未到期或已暂停的订阅会跳过。这里的接口均以 `/api/v1` 为前缀，Runner 不遍历数据库表。
2. **检查规则和队列。** 先查该对象在当前业务日期有没有生效的 `approval_flow`，再按订阅条件加上 `without_open_todo=true` 统计待处理数量。标准报价的请求是 `GET /sales-quotations?status=submitted&without_open_todo=true&page=1&size=1`。没有规则或队列为空，就不调用模型。
3. **运行驱动技能。** Runner 把技能、筛选条件、数量和本轮上限交给 Pi。Agent 再按技能指引查询具体单据和关联记录。[工作区规则](rules.md)决定谁审批（`approval_flow`）、核对什么（`data_rule`）、之后有哪些联动（`linkage`）。API 负责校验权限、引用关系和状态变更是否合法。
4. **核对结果。** Runner 记录每次运行，重新统计队列，检查新增的审批记录和待办。数量变化不代表分派正确。除了 `GET /flow-runs`，还要核对单据、接收人和审批记录。

Compose 默认每轮结束后等待约 30 秒，默认订阅每 5 分钟检查一次，一次最多处理 10 张单据。教学示例每次只处理一张。这里的定时轮询并不代表支持任意日报任务，也不监听每一次数据库变更。

## 用 Pi 实际运行示例 {#run-with-pi}

### 1. 准备独立的实验工作区

按[实验准备步骤](#quotation-lab)操作，不要同时运行自己的调度器。示例默认不安装，不适合直接接管生产审批。托管版驱动技能另行维护。自托管服务密钥权限很大，技能里的文字不能代替权限控制。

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

## 怎样扩展示例 {#change-the-example-safely}

审批人的身份写在规则里，不写进技能。示例只处理首次提交、无条件交给一人审批的情形。若要[按折扣分流](../customization/approvals.md)，请另写驱动技能，处理退回、重新提交等情况，并为每条分支准备测试。技能应有独立名称、匹配的推进权限和明确的停止条件。不要让两个驱动同时处理同一批单据。

| Flow Runner 运行现象 | 检查项 |
|---|---|
| 没有运行 | 订阅是否启用、是否到期或暂停、规则是否生效、筛选条件是否匹配 |
| 有运行但无变化 | `adapter=stub` 只轮询。核对实际安装的技能、模型权限和运行错误 |
| 待办一直未完成 | 审批人登录账号是否绑定正确员工，是否拥有 `approval.record` |
| 连续失败 | 默认连续三次未取得进展可能暂停订阅。先修复原因，再[解除暂停](../manual/administration.md) |

[为什么还需要一个 Flow Runner](../writing/07-why-we-need-a-flow-runner.md) ·
[系统架构](../reference/architecture.md) ·
[调用 Agent 的代码](https://github.com/AIE-enginehub/Oryh/blob/main/flow_runner/adapter.py)
