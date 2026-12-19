---
hide:
  - navigation
---

# ORYH

**软件只负责记录事实，业务逻辑全部交给 Agent。**

ORYH 是一套开源 ERP 和 CRM。用自然语言告诉 Agent 公司怎样做业务。ORYH 校验权限、保存单据，让你能查清每个决定影响了哪些记录。

用 Docker 启动演示公司后，先打开本机 Agent，粘贴安装指南里的连接提示词。让它查第一张发票，再在同一个会话里改一句规则，看看下一张报价交给谁。

[启动 Docker，连接 Agent](manual/install.md){ .md-button .md-button--primary }
[体验第一次审批派单](start/first-workflow.md){ .md-button }
[接入 Agent](manual/connect-agent.md){ .md-button }

## 从哪里开始

<div class="grid cards" markdown>

-   **一个 Agent，改一句规则**

    在 Docker 默认演示公司里提交两张 100 美元的报价。只改审核人，在首页对照两次待办和各自引用的原文。

    [对照两次派单 →](start/first-workflow.md) · [免密钥回放](concepts/flow-runner.md#offline-replay)

-   **体验演示公司的第一笔业务**

    在演示公司查一张未结清的发票，再预览一份报价，确认后只保存草稿。

    [跟着做一遍 →](start/first-transaction.md)

-   **看看一句话能改什么**

    客户订 12 件，东仓有 8 件，西仓有 10 件。把“一仓发齐”改成“东仓优先，西仓补足”，Agent 就会建议东仓发 8 件、西仓发 4 件。

    [跟踪这张订单 →](scenarios/sales.md) · [观看演示](https://youtu.be/xmoYj1fPGxQ)

-   **按公司需要改流程**

    哪些变化只要发布规则？什么时候需要改技能、新增对象或设置自动审批流程？

    [修改规则 →](customization/rules.md) · [用自己的 Agent 推进流程](concepts/flow-runner.md#use-your-own-agent) · [配置审批流](customization/approvals.md)

-   **为公司启用 ORYH**

    从空工作区开始，邀请同事，核对员工和 Agent 能看到什么、能做什么。

    [初始化工作区 →](manual/workspace.md) · [保护访问凭据](admin/security.md)

</div>

## 让 Agent 查第一张发票 {#first-invoice}

> 我连接的是哪个工作区？找一张未结清的销售发票，列出客户名称和未收金额。如果看不到符合条件的发票，请直接说明。不要修改任何记录。

如需核对原单，可在控制台查看。了解[什么是业务事实](concepts/facts.md)、[Agent 怎样决策](concepts/agents.md)和[如何复核操作](concepts/audit.md)。

## 设计说明

操作指南以[公开版 v2026.12.19](https://github.com/AIE-enginehub/Oryh/releases/tag/v2026.12.19) 为准，另行标明托管差异。可继续阅读[系统架构](reference/architecture.md)、[REST API](reference/rest.md)、[MCP](reference/mcp.md)、[规则版本](design/business-rules.md)或查看[源码](https://github.com/AIE-enginehub/Oryh)。

<a id="_4"></a>
<a id="fde"></a>

## 文章

[浏览全部文章](writing/index.md)，包括 ORYH 的设计探索、[本体论随笔](writing/index.md#_2)和 [FDE 随笔](writing/index.md#fde)。
