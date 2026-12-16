# 系统架构

用户让 Agent 安排发货。Agent 读取技能和适用的业务规则，提出方案，再调用接口。仓库人员可以在控制台核对同一批记录。

```text
浏览器 ─────── 控制台 ────────────┐
Agent ─── MCP 工具或 REST ───────┼── API ── PostgreSQL
可选的 Flow Runner ──────────────┘
```

## 各部分负责什么

| 组件 | 职责 |
|---|---|
| Agent 客户端 | 理解公司要求，核对事实，提出决策并请求执行 |
| 网关 | 转发控制台、API、浏览器授权和 MCP 请求 |
| 控制台 | 供有权限的人员管理工作区、检查记录和处理例外 |
| API | 识别身份，校验权限、状态和关联记录，保证数据一致性 |
| PostgreSQL | 保存工作区记录、版本、关联关系和审计数据 |
| [可选的 Flow Runner](../concepts/flow-runner.md) | 按订阅检查队列，运行驱动技能，依据工作区的规则和事实推进单据 |

## 跟踪一次请求

发货工具调用和 REST 请求进入同一套业务接口。分仓方案由 Agent 按规则制定，API 检查经办人和关联单据。库存过账后，同一张发货单再次过账会被拒绝。分别回查发货单和订单核对结果。

[Compose 部署](../manual/install.md)的四个核心服务为 `gateway`、`console`、`api` 和 `db`。[自己的 Agent](../concepts/flow-runner.md#use-your-own-agent) 独立运行，可按需调用或自行调度。也可以选用 [Flow Runner](../manual/operations.md#run-the-flow-runner) 检查队列并启动 Agent。

[REST API](rest.md) · [MCP](mcp.md) · [权限与技能对照](../design/capabilities-skills-api.md)
