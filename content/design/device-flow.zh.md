# 设备授权与技能包凭据 {#device-sign-in-and-credential-free-skills}

<a id="agent-self-connect-the-browser-device-flow"></a>
<a id="the-problem"></a>
<a id="testing"></a>
<a id="api-contract"></a>
<a id="key-model-two-mint-paths-different-semantics"></a>

## 先核对版本 {#check-your-version}

托管 MCP 通过浏览器 OAuth 登录，见[接入说明](../manual/connect-agent.md)。如果使用下载的技能，先运行 `unzip -l oryh-connect.zip` 检查引导包。

| 操作 | [公开版 v2026.12.12](https://github.com/AIE-enginehub/Oryh/blob/v2026.12.12/docs/device-flow.md) | 公开版 v2026.12.15.1（含 `scripts/oryh_connect.py`） |
|---|---|---|
| 下载公共引导包 | 不含个人密钥 | 不含个人密钥 |
| 安装个人技能包 | 文件可能带设备密钥，整个目录都要保密 | 凭据保存在单独的私有文件 |
| 设备自行下载个人包 | 保留原密钥 | 保留原密钥 |
| 管理员重新签发个人包 | 该用户之前的有效密钥失效 | 仅下载不会改变凭据 |

<a id="distribution-how-people-get-the-bootstrap-skill"></a>
<a id="the-approval-page"></a>

## 旧版连接步骤（v2026.12.12）

1. 从目标部署的 `/web/connect` 或 `GET /api/v1/connect-skill` 取得引导包。安装后让 `oryh-connect` 连接本设备。
2. 技能调用 `POST /api/v1/auth/device/start`。设备代码留在本机。本人在浏览器检查站点、设备名和短码，匹配后授权。
3. `POST /api/v1/auth/device/token` 返回等待、拒绝、过期或已批准。获批凭据只交付一次。若响应丢失，重新发起授权并撤销未使用的设备。
4. 下载 `GET /api/v1/my/skill-bundle` 后核对当前身份与公司。后续用 `oryh-skill-sync` 同步。授权新设备不会主动撤销其他设备，丢失设备要在**设置与自动化 → 访问凭证**中明确撤销。

## 在 v2026.12.15.1 中连接设备 {#the-flow}

从目标部署的 `/web/connect` 下载引导包，确认其中包含 `scripts/oryh_connect.py`。在解压的连接目录运行 `python3 scripts/oryh_connect.py`。脚本读取 `connection.json`，完成浏览器授权和轮询，核对 `GET /auth/me`，先暂存技能包并验证私有凭据，最后替换对应安装。非本机地址使用 HTTPS。

## 同时服务两家公司 {#two-employers-one-agent}

格式 2 的清单通过 `credential_profile` 区分 API 地址、部署、工作区和用户或服务身份。两家公司目录重名时，用 `--install-dir <directory>` 选择不同的父目录。不要把两套安装合并。

<a id="after-connecting"></a>

## 脚本如何保管凭据 {#local-credentials}

个人凭据位于 `~/.oryh/credentials/<credential_profile>.json`，可能包含密钥和刷新令牌。不要把文件交给 Agent、加入版本库或同步到公共目录。技能包里仍有公司资料，也需要妥善保管。

<a id="security-properties"></a>

### 文件权限与边界 {#permissions-and-limits}

POSIX 上目录权限为 `0700`，文件为 `0600`。Windows 使用当前用户目录下的私有访问控制。凭据以明文存放，同一操作系统用户下的其他进程仍可能读取，共用设备应分账号或隔离运行。

## 脚本迁移与撤销 {#migration-and-revocation}

在提供脚本的新引导包目录中执行以下命令，将示例路径换成旧安装目录。

```sh
python3 scripts/oryh_connect.py --migrate /path/to/oryh-skills-company
```

脚本会检查服务器和工作区。密钥已失效时加 `--reconnect` 重新授权。若有匹配的旧刷新文件，可用 `--legacy-refresh-file` 指定其路径。核对新安装后，在访问凭证中撤销暴露过的旧设备，检查历史压缩包和备份。脚本版同步可在已安装的同步技能目录使用 `python3 scripts/oryh_connect.py --sync`。
