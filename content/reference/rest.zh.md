# REST API

以运行实例上的契约为准。在 `/redoc` 浏览操作，在 `/openapi.json` 查看请求和返回结构。设计说明中未标前缀的接口路径都相对于 `/api/v1`。

## 本机只读检查

以下命令用于[本机试用](../manual/install.md)。连接其他机器时使用已验证的 HTTPS 源地址。

```bash
base=http://127.0.0.1:8080
curl -fsS "$base/openapi.json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["info"]["title"])'
```

下一步先通过私有密钥管理工具把个人密钥载入 `ORYH_API_KEY`。以下命令通过标准输入把请求头交给 curl，只打印工作区编号。

```bash
set +x
: "${ORYH_API_KEY:?Load a private key first}"
printf 'X-API-Key: %s\n' "$ORYH_API_KEY" | curl -fsS -H @- "$base/api/v1/tenant" |
  python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["id"])'
```

读取业务记录前，核对返回的 `data.id` 是否属于目标公司。不要记录请求头或将其贴到工单里。

## 检查一张单据

| 请求 | 核对内容 |
|---|---|
| `GET /api/v1/auth/me` | 调用者身份 |
| `GET /api/v1/sales-orders/{id}/detail` | 每行待发数量 |
| `GET /api/v1/shipments?sales_order_id={id}` | 已有的发货单 |
| `GET /api/v1/business-rules?kind=policy&in_force_on=2026-07-15` | 示例日期当时可见且有效的制度版本 |

用已知编号替换占位符。401 先查凭据，403 核对具体权限，404 也可能与可见范围有关。409 时重新读取状态，422 时检查报错字段或约束。写入超时后先查原单再重试。

[权限对照](../design/capabilities-skills-api.md) · [使用 MCP](mcp.md)
