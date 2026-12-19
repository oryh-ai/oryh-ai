# 接入你的 Agent

先确认业务数据存在哪里。托管账号访问 `oryh.ai` 上的公司。[本地试用](install.md)使用独立的账号、数据库和连接页面。

## 复制连接提示词 {#copy-prompt}

[启动 Docker](install.md) 后，使用能下载文件、安装技能并运行 Python 3 的本地 Agent。下面的提示词适用于默认地址。若端口或域名不同，请替换两处地址，或从自己部署的 `/web/connect` 页面复制。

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

首次登录后，请在[总览页](http://127.0.0.1:8080/)修改初始密码。如果客户端要求重开会话才能加载技能，直接[检查连接](#check-the-connection)，无需再次授权。

远程 Agent 无法直接访问你电脑的本机地址，请勿为此将演示库暴露到公网。Agent 无法安装文件或服务端版本早于 v2026.12.19 时，按下文的手动安装步骤操作。

## 托管工作区 {#hosted-workspace}

使用个人或工作邮箱[注册 oryh.ai](https://oryh.ai/web/register)。点击邮件中的验证链接，即可创建工作区并立即登录。如果团队已有工作区，请联系团队管理员邀请你加入。

选择下方一种客户端，在浏览器中授权。使用托管 MCP 无需单独下载技能包。

**Claude Code**

```bash
claude mcp add --transport http oryh https://oryh.ai/mcp
```

在 Claude Code 中输入 `/mcp`，选择 `oryh`，按提示登录。

**Codex**

```bash
codex mcp add oryh --url https://oryh.ai/mcp
codex mcp login oryh
```

在浏览器中核对公司和账号，确认后批准。回到客户端[检查连接](#check-the-connection)。

## 本地试用或自托管工作区 {#api-key}

本地试用的地址是 `127.0.0.1:8080`。请在运行 ORYH 的电脑上使用本地 Agent。远程机器或独立容器里的 `127.0.0.1` 指向它自身。团队自建服务时，请把下文的本机地址换成实际的 HTTPS 地址。

### 手动安装

### 1. 下载引导技能

在 <http://127.0.0.1:8080/web/connect?lang=zh> 展开**手动安装**，或在终端下载并查看压缩包目录。

```bash
curl -fL http://127.0.0.1:8080/api/v1/connect-skill -o oryh-connect.zip
unzip -l oryh-connect.zip
```

引导技能带有签发它的服务器地址。更换服务器时请重新下载。不要把管理员密码或服务密钥发给 Agent。

### 2. 安装技能 {#2-agent}

从下载目录执行对应命令。检查客户端的技能目录下是否有 `oryh-connect/SKILL.md`。如果客户端已经扫描过技能目录，请开启新会话。

| 客户端 | 安装命令 |
|---|---|
| Claude Code | `mkdir -p ~/.claude/skills && unzip oryh-connect.zip -d ~/.claude/skills` |
| Codex 或 Copilot CLI | `mkdir -p ~/.agents/skills && unzip oryh-connect.zip -d ~/.agents/skills` |
| Hermes | `mkdir -p ~/.hermes/skills && unzip oryh-connect.zip -d ~/.hermes/skills` |
| OpenClaw | `unzip oryh-connect.zip && openclaw skills install ./oryh-connect --global` |

### 3. 让 Agent 连接

告诉 Agent「请用 oryh-connect 把这台设备连接到我的本地 ORYH 工作区」。在自己的浏览器里打开链接，核对页面上的设备名称和短码，确认与 Agent 显示的一致，再用本地账号登录并批准。

### 4. 检查个人技能包 {#4-agent}

工作区会根据[你的权限和技能分发范围](../design/capabilities-skills-api.md)选择技能。引导包不含密钥。授权后生成的**个人技能包**按版本处理凭据。

- **公开版 `v2026.12.12`** 的个人技能文件可能包含设备密钥，请妥善保管整个目录。
- **公开版 `v2026.12.15.1`** 的个人技能包不含设备密钥。连接脚本 `scripts/oryh_connect.py` 把凭据保存在技能目录之外。同步技能不会改变设备授权。升级旧设备前，请先阅读[设备授权与迁移说明](../design/device-flow.md)。

## 检查连接 {#check-the-connection}

> 我目前连接的是哪家公司、哪个账号？查一张尚未收清的销售发票，列出客户、币种和未收金额。如果没有可见的发票，请直接说明。不要创建或修改任何记录。

全新的 **Northwind Instruments** 演示工作区中，Agent 应查到 **Cascade Marine Lab** 的未结金额为 **7,400 美元**。如需核对原单，可在控制台查看销售发票 *Cascade Q4 Calibration Supply*。空工作区里可能没有发票。如果公司名称不对，先检查客户端连接的服务器，确认之前请勿写入数据。

## 保持最新

让 Agent 运行 `oryh-skill-sync` 更新本地技能。设备访问失败时，在**访问凭证**中查看设备状态，必要时通过 `oryh-connect` 重新连接。使用托管 MCP 时，请通过客户端重新完成 OAuth 授权。

## 下一步

在演示公司试做[第一笔业务](https://docs.oryh.ai/zh/start/first-transaction/)。

[初始化工作区](workspace.md)或[尝试日常业务](daily-use.md)。
