# 运维

## 备份

用 PostgreSQL 备份保存工作区业务记录和历史。另行妥善保管部署配置、外部文件和恢复所需的凭据，严格限制数据库备份的访问权限。

```bash
docker compose exec -T db pg_dump -U ofbiz -d oryh > oryh-$(date +%F).sql
```

恢复时，请使用独立的空数据库卷，保留原数据库和备份。只启动 `db` 服务，等数据库就绪后导入备份，再启动应用。先启动整套服务会在恢复前创建一个新工作区。将文件名换成实际备份文件名。

```bash
docker compose up -d --wait db
docker compose exec -T db psql -U ofbiz -d oryh < oryh-2026-08-29.sql
docker compose up -d --wait
```

全新数据库可能提示授权所需的 `oryh_app` 角色尚不存在。API 首次启动时会创建该角色并重新授予权限。检查应用日志，确认识别到了恢复的工作区，再核对记录。

## 升级

先备份并验证恢复流程。如果旧数据库中保留着库存快照，请先阅读[库存快照迁移说明](https://github.com/AIE-enginehub/Oryh/blob/v2026.12.15.1/docs/development/retire-inventory-snapshots.md)。旧表还有数据时，迁移会停止。

### 升级预构建镜像到 v2026.12.15.1

从 `v2026.12.15` 升级时，数据库版本保持在 `0138`。备份后按下方步骤更新镜像，保留原有数据库和设备凭据。

#### 从 v2026.12.12 升级前的额外检查

暂停写入和自动化任务，先将备份恢复到隔离环境并演练升级。API 启动时会从 `0135` 依次执行三项迁移。

- **0136 库存调拨**。核对同一调拨行、同一库存位置和同一方向上的重复过账。重复记录会阻止唯一索引创建，仅做反向调整无法消除重复键。
- **0137 调拨申请**。原 `fulfilled_quantity` 必须等于所有关联调拨行的数量之和。没有关联行时应为零。先核对原始记录并解决差异。
- **0138 门店日报**。核对缺少 `store_id` 的日报。去掉首尾空格后的名称或编码必须在该租户内唯一匹配门店，且同店同日不能冲突。无法匹配时请与数据负责人确认，保留所有修订。

检查失败时保留原始记录，解决差异后重新演练。禁止跳过迁移或直接标记版本。回退时一并恢复升级前的备份、代码与镜像。

#### 更新镜像

使用原有的 Compose 项目和数据库卷。在原目录保留本地配置，将 `.env` 中的 `ORYH_API_TAG`、`ORYH_CONSOLE_TAG` 和选用的 `ORYH_RUNNER_TAG` 设为 `v2026.12.15.1`。核对[镜像名称](https://github.com/AIE-enginehub/Oryh#running-it)，清除终端中覆盖这些配置的旧变量。

```bash
git fetch origin tag v2026.12.15.1
git switch --detach v2026.12.15.1
docker compose up -d --pull always --no-build --wait
```

恢复写入前确认 `/openapi.json` 中的 API 版本为 `2026.12.15.1`，核对一张已有发票的列表和详情金额。从 `v2026.12.12` 升级时，还应核对调拨与日报，改用 `store_id` 或 `store_code` 记录日报，确认 `store_report.record` 权限，刷新 MCP 工具列表，改用 `oryh_read` 和带幂等键的 `oryh_write`。[迁移旧设备技能包](../design/device-flow.md#migration-and-revocation)后，验证工作区和只读请求，再停用旧密钥。恢复流程 Agent 前先检查凭据文件。

### 从源码升级

以下命令适用于跟踪分支的源码部署。

```bash
git pull
docker compose up -d --build --wait
docker compose logs -f api
```

应用启动时会执行数据库迁移。看到 `ensure_standalone_tenant` 提示工作区已存在，表示引导脚本保留了已有数据。

## 邮件

在你配好 SMTP 之前，`ORYH_EMAIL_BACKEND=console` 会把外发邮件打印到 API 日志而不是发出去。应付几封邀请是够用的：

```bash
docker compose logs api | grep -A6 "\[oryh email\]"
```

启用 SMTP 前，先为共享部署配置 TLS，并把 `ORYH_BASE_URL` 设为对外使用的 HTTPS 源地址。邀请和密码重置链接需要这个地址。控制台邮件日志中包含有效链接，请按敏感资料保管。

<a id="_5"></a>

## 启动流程 Agent（可选） {#run-the-flow-runner}

**新开发者建议先[使用自己的 Agent](https://docs.oryh.ai/zh/concepts/flow-runner/#use-your-own-agent)。** 如果自行唤醒 Agent 或使用自己的调度器，请跳过本节。希望由 ORYH 按订阅检查队列、启动 Agent 时，再启用 Flow Runner。Agent 解读规则，在权限范围内分派待办、推进状态或生成关联单据。每个队列只保留一个执行方。

Compose 的 `flow-runner` 配置会启动第五个服务，镜像已包含 Pi 运行时。请先[启动四个核心服务](install.md)并确认工作区可用。

### 1. 配置工作区和模型

将[首次启动](first-boot.md)日志中的 `workspace id` 填入 `tenant_id`。在**访问凭证**中签发专用服务密钥，或使用首次启动时保存的 `agent key`。如果没有工作区 ID，可用服务密钥作为 `X-API-Key` 请求头访问 `GET /api/v1/tenant`，读取返回的 `data.id`。

把 `flow-runner-credentials.example.json` 和 `flow-runner-provider.example.json` 复制到仓库外的私有目录，去掉文件名中的 `.example`，只在副本中填写密钥。旧版没有模板时可按下方示例创建文件。确保容器内的 UID 10001 能够读取。请勿把真实密钥写入版本库或发给 Agent。

`flow-runner-credentials.json` 指定要处理的工作区。

```json
[{"tenant_id": "<工作区 ID>", "api_key": "<工作区服务密钥>"}]
```

`flow-runner-provider.json` 保存模型提供商所需的密钥。下面以 Anthropic 为例。

```json
{"ANTHROPIC_API_KEY": "<模型密钥>"}
```

在 Compose 文件旁的 `.env` 里填写文件的实际路径和已开通的模型。

```dotenv
ORYH_RUNNER_CREDENTIALS_HOST_FILE=/absolute/path/to/flow-runner-credentials.json
ORYH_RUNNER_PROVIDER_HOST_FILE=/absolute/path/to/flow-runner-provider.json
ORYH_RUNNER_PI_BINARY=pi
ORYH_RUNNER_PI_PROVIDER=anthropic
ORYH_RUNNER_PI_MODEL=<模型 ID>
```

如果只想检查轮询，可将 `ORYH_RUNNER_PI_BINARY` 留空，提供商文件填 `{}`。此时可以记录轮询情况，不调用模型，也不推进单据。

### 2. 先配置一条流程

以销售报价为例，为审批人关联员工档案，在[业务规则](../design/business-rules.md)中发布该类单据的 `approval_flow`。规则需要在测试日期生效，并能定位实际审批人。

公开版需要安装驱动技能。在一次性测试工作区可[导入报价示例](https://docs.oryh.ai/zh/concepts/flow-runner/#run-with-pi)。自己的业务流程可让管理员的 Agent 使用 `oryh-skill-author` 编写技能，或导入已有技能。技能元数据需要匹配推进权限，例如 `required_capability: quotation.advance`。在指令中写明怎样读取审批规则、选择审批人并调用 ORYH API。

如需导入本地技能目录，请替换下面的目录，并先把 `TENANT_ID` 设为实际工作区 ID。

```bash
docker compose exec api mkdir -p /tmp/oryh-workflow-skill
docker compose cp ./my-flow-skill/. api:/tmp/oryh-workflow-skill/
docker compose exec api python scripts/import_skill.py /tmp/oryh-workflow-skill --tenant-id "$TENANT_ID"
```

创建或导入技能后，运行 `docker compose exec api python scripts/sync_tenant_defaults.py`。在控制台的**流程 Agent**页面检查是否有启用的订阅，并核对单据类型 `entity_type` 和驱动技能 `driver_skill`。

### 3. 验证单据是否推进

**使用预构建镜像试用**时，在现有 `.env` 中的 `ORYH_API_TAG` 后追加 `ORYH_RUNNER_IMAGE=ghcr.io/aie-enginehub/oryh-flow-runner` 和 `ORYH_RUNNER_TAG=${ORYH_API_TAG}`。四个核心服务已启动时，只需启动 Runner：

```bash
docker compose --profile flow-runner up -d --pull always --no-build --no-deps flow-runner
```

**从源码构建**时，不设置上述预构建镜像参数，改用：

```bash
docker compose --profile flow-runner up -d --build --wait
```

两种方式都可以这样检查服务：

```bash
docker compose --profile flow-runner ps
docker compose --profile flow-runner logs --tail=100 flow-runner
```

启用模型后，在日志里检查 `adapter=pi` 和工作区处理记录。提交一张符合订阅条件、尚无待审批任务的测试单据，再核对单据上的实际任务、指派人或状态变化。

若没有推进，请检查工作区 ID、服务密钥、订阅筛选条件、审批规则生效日期和单据类型。执行失败时，再查看运行记录和日志里的技能或模型授权错误。

仅暂停自动推进时，执行 `docker compose --profile flow-runner stop flow-runner`。

## 排障 {#_6}

**某个服务不 healthy。**

```bash
docker compose ps
docker compose logs api
docker compose logs gateway
```

API 自己的健康端点是 `/healthz`，网关的是 `/_health`。

**能打开控制台，但无法读取数据。** 通常是 API 还在跑迁移，或者迁移失败了。`docker compose logs api` 会说是哪一种。

**邮件里的链接指向错误的主机。** 设 `ORYH_BASE_URL` 然后重启 API。

**agent 收到 `401 invalid API key`。** 凭据没了或被停用了。用 `oryh-connect` 重连；在 *访问凭证* 里查这把密钥的状态。

**agent 装的是另一个部署的技能。** 技能包里带着签发它的部署地址。从你真正要用的那个部署下载 `oryh-connect`，重新连接。

**某个技能谁也没触达。** 技能页面对「定向到具名人员但一个都没指定」的技能显示 **定向 · 无人**。指定人。**仅托管代理** 是另一回事：审批流技能出厂就是这样，不用管。

**端口被占了。** 设 `ORYH_CONSOLE_PORT` 然后重启。

## 删除 {#_7}

```bash
docker compose down            # 停止；数据卷保留
docker compose down -v         # 停止，并永久删除数据库
```

第二条不可恢复。没有软删除，也没有第二份副本。

## 反馈问题 {#_8}

普通故障可在 [GitHub Issues](https://github.com/AIE-enginehub/Oryh/issues) 提供版本号、最小复现步骤和脱敏的报错片段。去掉密钥、密码、邀请与重置链接、个人信息和客户数据，不要上传完整启动日志。

疑似漏洞请依照[安全报告说明](https://github.com/AIE-enginehub/Oryh/blob/main/SECURITY.md)，在 GitHub 的 **Security → Report a vulnerability** 私下提交，用模拟数据复现。请勿公开漏洞细节。
