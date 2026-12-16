# 安装部署

## 需要什么

安装 Git 和 Docker，使用 Compose v2 或更高版本。四个核心服务合计需要约 2 GB 内存和一个可用的 8080 端口。以下命令适用于 macOS、Linux 或 WSL。试用本地版无需注册托管账号。

## 跑起来

### 使用预构建镜像试用 {#prebuilt}

打开一个新终端，在新目录里执行以下命令。源码、API 和控制台使用同一版本，网关只监听本机。要从空工作区开始，请在首次运行 `docker compose up` 前，按下文“第一个工作区”的说明关闭演示数据。

```bash
git clone --depth 1 --branch v2026.12.16 https://github.com/AIE-enginehub/Oryh.git oryh-trial &&
cd oryh-trial && (
cat > .env <<'EOF'
ORYH_CONSOLE_PORT=127.0.0.1:8080
ORYH_API_IMAGE=ghcr.io/aie-enginehub/oryh-api
ORYH_CONSOLE_IMAGE=ghcr.io/aie-enginehub/oryh-console
ORYH_API_TAG=v2026.12.16
ORYH_CONSOLE_TAG=v2026.12.16
EOF
docker compose up -d --pull always --no-build --wait
)
```

镜像名、版本和本机端口已写入 `oryh-trial/.env`。换终端后进入这个目录即可继续操作。终端里已导出的同名环境变量优先级更高。可用 `docker compose config --images` 和 `docker compose port gateway 8080` 核对版本和地址。如需从源码构建，请使用另一个目录。

### 从源码构建 {#from-source}

需要修改代码时，另开终端，用独立目录构建。如果试用环境正在占用 8080 端口，请先停止试用服务。

```bash
git clone https://github.com/AIE-enginehub/Oryh.git
cd Oryh
printf '%s\n' ORYH_CONSOLE_PORT=127.0.0.1:8080 >> .env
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

打开 <http://127.0.0.1:8080/>。默认管理员是 `admin@oryh.local`。在自己的终端里查看[首次启动日志](first-boot.md)，登录后在总览页点击**修改密码**。日志还含有服务密钥，请勿把日志粘贴到聊天或工单中。

```bash
docker compose logs api | grep -A6 "standalone workspace created"
```

## 体验演示工作区 {#demo-workspace}

打开 <http://127.0.0.1:8080/openapi.json>，核对 `info.version`。本次预构建试用应显示 `2026.12.16`。如果 PostgreSQL 报错 `No space left on device`，请同时检查 Docker 虚拟磁盘和宿主机的可用空间。

首次启动默认创建虚拟公司 Northwind Instruments，总览页会显示 **3 条业务记录**。点击**查看示例发票**，核对 Cascade Marine Lab 的发票 `INV-000001`，未结金额应为 **7,400 美元**。返回总览页[接入智能体](connect-agent.md)，展开**试做一张报价**，先做只读推演。保存草稿后，可点击报价列表的**刷新**，或保持页面可见，等待最多 15 秒。

想看业务流程如何变化？[用一个 Agent 改一句规则](https://docs.oryh.ai/zh/start/first-workflow/)。在首页依次复制三条提示词，每步执行后刷新。两张 100 美元的报价先后交给 Avery（v1）和 Blair（v2），都停在待审核状态。实验使用独立命名的规则，不修改默认折扣制度，无需另开工作区、切换账号或启动 Flow Runner。已有数据库不会补写演示数据。体验新版时，请先停止旧实例，换新目录和独立的 Compose 项目名。

使用 `docker compose stop` 暂停服务，使用 `docker compose start` 恢复。源码有改动时，可重新执行 `docker compose up -d --build --wait`。重启会保留数据，执行 `docker compose down -v` 会删除数据库卷。

## 配置

配置放在 compose 文件旁边的 `.env` 里。预构建镜像试用通过 `.env` 固定镜像版本和本机地址。`.env.example` 列了全集，下面这些是真实部署会用到的。

### 对外地址

```bash
ORYH_CONSOLE_PORT=127.0.0.1:8080          # 网关对外暴露的端口
ORYH_BASE_URL=https://oryh.example.com
```

仅在本机回环地址试用时留空 `ORYH_BASE_URL`。跨机器使用时，在反向代理上配置 TLS，限制后端只接受内部访问，把 `ORYH_BASE_URL` 设为对外使用的 HTTPS 源地址。核对新技能包和邀请链接中的地址。SMTP 发送邀请与密码重置链接前需要显式设置该地址。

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
