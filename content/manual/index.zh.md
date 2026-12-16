# 认识 ORYH {#_1}

ORYH 是面向通用 AI Agent 的开源 ERP 和 CRM。Agent 读取适用规则，提出方案并请求执行。ORYH 校验权限与数据一致性，记录结果。即使仓库分配规则变了，客户下单的数量也保持原样。

本手册介绍 ORYH 自托管版。每套部署对应一家公司。已有 **oryh.ai** 托管账号的用户可以直接[连接托管工作区](connect-agent.md#hosted-workspace)。

## 第一次试用 {#_2}

1. [启动本地试用](install.md)，然后[登录控制台](first-boot.md)。新数据库默认包含虚拟公司 **Northwind Instruments** 的演示数据。
2. [接入本地 Agent](connect-agent.md)，让它查一张尚未收清的发票。在控制台核对客户和金额。
3. [用一个 Agent 改一句规则](https://docs.oryh.ai/zh/start/first-workflow/)，比较两张 100 美元报价的待办接收人。
4. 在演示公司[预览并保存报价草稿](https://docs.oryh.ai/zh/start/first-transaction/)，回查结果，不发送给客户。
5. 查看 Agent 做决定时依据的[业务规则](../design/business-rules.md)。控制台还能查看人员权限、技能分发和已发生的操作。

准备录入自己公司的数据时，请在**首次启动前**按[安装说明](install.md)选择空工作区。重启服务会保留已有记录。

## 建议阅读顺序 {#_3}

| 步骤 | 页面 |
|---|---|
| 1 | [安装部署](install.md) —— 环境要求、四个服务、配置项 |
| 2 | [首次启动](first-boot.md) —— 只打印一次的凭据，以及登录 |
| 3 | [接入你的 Agent](connect-agent.md) —— 设备授权流程与技能包 |
| 4 | [初始化工作区](workspace.md) —— 人员、权限、主数据、制度 |
| 5 | [日常使用](daily-use.md) —— 每种角色实际怎么用 |
| 6 | [管理控制台](administration.md) —— 逐个页面 |
| 7 | [运维](operations.md) —— 备份、升级、邮件、排障 |

至于为什么这样建模，设计说明是另一条线：[能力与技能](../design/capabilities-skills-api.md)、[设备授权流程](../design/device-flow.md)，以及各个业务对象的说明。
