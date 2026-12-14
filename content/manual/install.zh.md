# 安装部署

## 需要什么

安装 Git 和 Docker，使用 Compose v2 或更高版本。四个核心服务合计需要约 2 GB 内存和一个可用的 8080 端口。以下命令适用于 macOS、Linux 或 WSL。试用本地版无需注册托管账号。

## 跑起来

### 使用预构建镜像试用 {#prebuilt}

打开一个新终端，在新目录里执行以下命令。源码、API 和控制台使用同一版本，网关只监听本机。要从空工作区开始，请在首次运行 `docker compose up` 前，按下文“第一个工作区”的说明关闭演示数据。

```bash
git clone --depth 1 --branch v2026.12.12 https://github.com/AIE-enginehub/Oryh.git oryh-trial
cd oryh-trial
export ORYH_CONSOLE_PORT=127.0.0.1:8080
export ORYH_API_IMAGE=ghcr.io/aie-enginehub/oryh-api
export ORYH_CONSOLE_IMAGE=ghcr.io/aie-enginehub/oryh-console
export ORYH_API_TAG=v2026.12.12 ORYH_CONSOLE_TAG=v2026.12.12
docker compose up -d --pull always --no-build --wait
```

请保留这个终端。换终端时，需要在运行 Compose 之前重新设置上面的环境变量，也可以将这些设置写入 `oryh-trial/.env`。

### 从源码构建 {#from-source}

需要修改代码时，另开终端，用独立目录构建。如果试用环境正在占用 8080 端口，请先停止试用服务。

```bash
git clone https://github.com/AIE-enginehub/Oryh.git
cd Oryh
export ORYH_CONSOLE_PORT=127.0.0.1:8080
docker compose up -d --build --wait
```

### 检查服务并登录 {#check-services}

运行 `docker compose ps`，确认四个服务均为 healthy。

| 服务 | 用途 |
|---|---|
| `db` | PostgreSQL 16，保存工作区记录。 |
| `api` | FastAPI，启动时执行数据库迁移并处理请求。 |
| `console` | 浏览器控制台，展示记录与设置。 |
| `gateway` | nginx，负责发布本地端口。 |

打开 <http://127.0.0.1:8080/>。默认管理员是 `admin@oryh.local`。在自己的终端里查看[首次启动日志](first-boot.md)，登录后立即修改生成的密码。日志还含有服务密钥，请勿把日志粘贴到聊天或工单中。

```bash
docker compose logs api | grep -A6 "standalone workspace created"
```

## 体验演示工作区 {#demo-workspace}

首次启动默认创建虚拟公司 Northwind Instruments，包含客户、库存、发票和业务规则。[连接本地 Agent](connect-agent.md) 后，可以先查一张发票。需要自动推进审批时，再[配置流程 Agent](operations.md)。

使用 `docker compose stop` 暂停服务，使用 `docker compose start` 恢复。源码有改动时，可重新执行 `docker compose up -d --build --wait`。重启会保留数据，执行 `docker compose down -v` 会删除数据库卷。

## 配置

配置放在 compose 文件旁边的 `.env` 里。每一项都有能用的默认值，所以试用性质的部署完全可以不写 `.env`。`.env.example` 列了全集，下面这些是真实部署会用到的。

### 对外地址

```bash
ORYH_CONSOLE_PORT=127.0.0.1:8080          # 网关对外暴露的端口
ORYH_BASE_URL=https://oryh.example.com
```

`ORYH_BASE_URL` 是规范的浏览器访问源。如果只是通过 IP 走明文 HTTP 自己试用，就别设 —— 链接和来源校验会跟着每个请求进来的地址走，这在试用阶段正合适。一旦这台机器不只有你能访问，就应该设上：它会被渲染进技能包、邀请链接和密码重置链接，而且 **SMTP 在没有它的情况下会拒绝发送安全链接**。

### 第一个工作区

默认管理员为 `admin@oryh.local`。如果要创建不含演示数据的公司，请在**首次启动前**将以下设置写入 Compose 文件旁的 `.env`，并替换公司名和管理员邮箱。

```dotenv
ORYH_STANDALONE_SEED_SAMPLE=false
ORYH_STANDALONE_COMPANY_NAME=示例公司
ORYH_STANDALONE_ADMIN_EMAIL=admin@acme.example.com
ORYH_STANDALONE_ADMIN_PASSWORD=
```

密码留空时系统会自动生成并[仅在首次启动时打印](first-boot.md)。已有工作区不会因修改这些设置而被清空或重建。

### 语言

```bash
ORYH_LOCALE=zh                              # zh 或 en（自托管默认 en）
```

决定服务端自己写出和预置的内容的语言：出厂词汇表（假别、报销类别、付款方式等）、能力目录、系统邮件、控制台外壳。自托管部署默认英文，中文公司把它设为 `zh`。网页会跟随浏览器语言；技能和业务规则是工作区自己的文字，作者写什么语言就是什么语言。

### 邮件

```bash
ORYH_EMAIL_BACKEND=console      # standalone 的默认值
```

`console` 会把所有外发邮件 —— 邀请、密码重置 —— **打印到 `api` 服务的日志**里，而不是真的发出去。这是刻意的：一台新装的机器没有邮件中继，而邀请必须仍然能从 `docker compose logs` 里拿到。等你有中继了再切成真发：

```bash
ORYH_EMAIL_BACKEND=smtp
ORYH_SMTP_HOST=smtp.example.com
ORYH_SMTP_PORT=465
ORYH_SMTP_SECURITY=ssl
ORYH_SMTP_USER=service@example.com
ORYH_SMTP_PASSWORD=...
ORYH_SMTP_FROM=service@example.com
```

如果中继是按出口 IP 认证的，`ORYH_SMTP_USER` 和 `ORYH_SMTP_PASSWORD` 可以不填。`ORYH_BASE_URL` 不行 —— 见上。

### 数据库口令

```bash
ORYH_APP_DB_PASSWORD=change-me
```

API 运行时以受限的 `oryh_app` 角色连接，行级安全因此生效；迁移则用属主角色。在这个部署装进真实数据之前，把它改成你自己的值。

## 下一步

[首次启动](first-boot.md) —— 凭据在哪，以及拿它做什么。
