# MCP

ORYH 在部署源地址的 `/mcp` 提供 Streamable HTTP 端点。托管地址只用于托管工作区。使用 Claude Code 或 Codex 时，按[接入命令](../manual/connect-agent.md#hosted-workspace)操作，在浏览器中授权。

## MCP 客户端可以获取什么

| 协议方法 | 用途 |
|---|---|
| `prompts/list` 和 `prompts/get` | 找到并阅读适用技能，了解检查和确认步骤。 |
| `resources/list` 和 `resources/read` | 读取技能引用的配套资料。 |
| `tools/list` 和 `tools/call` | 发现可用操作，并传入结构化参数执行。 |

服务端通过 HTTP 接收 JSON-RPC 请求。工具调用复用 [REST](rest.md) 的应用路由，仍按登录身份和记录可见范围校验。只展示工具列表的客户端可能没有加载技能说明。

## 不写入也能验证连接

> 先确认我的工作区和登录身份。读取相应技能，找一张能看到的订单并列出未发数量。不要提交、审批或发货。

核对工作区再继续。找不到提示时，检查分发对象、角色权限，以及客户端是否支持提示。切换账号后刷新会话，重新确认身份。要安装本地技能，参阅[设备授权](../design/device-flow.md)。

[服务端实现](https://github.com/AIE-enginehub/Oryh/blob/v2026.12.15.1/app/api/mcp.py)
