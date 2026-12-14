# 自定义对象类型

外勤团队需要记录现场勘查地点和门的数量。先检查内置集合。客户、产品和订单继续使用内置类型，其他流程才能沿用已有的关联。

## 定义最少必要字段

请有权限的管理员在**设置与自动化 → 对象类型**中检查 `site_survey`。以下示例只定义数据字段，类型名称和生命周期另行填写。

```json
{
  "type": "object",
  "required": ["site", "door_count"],
  "properties": {
    "site": {"type": "string", "minLength": 1},
    "door_count": {"type": "integer", "minimum": 0}
  }
}
```

> 为勘查单设计草稿、已提交、已复核三个状态。复核前允许纠错。列出允许的流转、谁能操作，以及对已有记录有什么影响。先不要保存。

字段约束负责检查取值。哪些情况需要照片可以写入 `data_rule`，由谁复核可以写入 `approval_flow`。保存后用 `GET /object-type-definitions?object_type=site_survey` 回查定义。

## 测试一条正确数据和一条错误数据

在测试工作区，用具有 `business_object.write:site_survey` 的身份让 `oryh-business-object` 预览“A 区卸货口，3 扇门”。确认保存一张草稿并读回。再验证填负数时会被拒绝。另行核对查看者的 `business_object.read:site_survey` 权限。

每周可用 `oryh-business-object-summary` 在可见范围内汇总。收紧字段约束或删除状态前，先拿旧记录验证兼容性。

[控制访问](../concepts/skills.md) · [配置复核流程](approvals.md)
