# 零售与企业客户 {#customers-one-table-for-retail-and-b2b-and-why-not-party}

个人会员和企业客户都进入内置客户集合。用 `customer_id` 串起报价、订单、发票和核销。营销活动归属跟着线索和商机走。预存款、信用额度和积分见[结算账户](billing-accounts.md)。

## 为什么共用客户表 {#why-one-table}

同一个客户可以有多份报价、订单和发票。零售与企业客户的开票、未收金额、账龄和核销计算遵循相同路径。积分和货币按账户单位区分，客户类型不需要改变交易结构。

## 身份与业务分类 {#two-axes-deliberately-different-in-kind}

| 字段 | 取值 | 使用原则 |
|---|---|---|
| `customer_kind` | `person`、`company` 或空 | 表达主体身份。来源没说明时保留未知。 |
| `customer_type` | 工作区的 `type_options` 字典 | 可按业务设零售、批发、经销商等类别。 |

例如一家经销公司可以同时是 `company` 和经销商。能否赊销、用哪种价格，需查当前协议和公司规则，单靠分类无法确定。

## 导入和查重 {#retails-one-real-structural-difference}

批量导入需要稳定的 `customer_code`。优先沿用原系统的客户号或会员编号。按手机号可以快速检索，但一家人可能共用号码，不能只凭手机号合并。重跑导入前先核对相同外部编号的记录。

多个来源的会员资料有差异时，先在 `/customer-identities` 保留每个来源和外部编号。由持有 `master_data.manage` 的人员检查证据、可信度和有效期，通过 `/customer-identity-links` 建立关联。用 `GET /customer-identities/{identity_id}/resolved` 查看当前有效的关联。发现关联错误时，使用 `POST /customer-identity-links/{link_id}/revoke` 撤销并复核，保留原始身份。

## 客户、供应商与员工 {#why-not-party-and-when-to-revisit}

销售单据关联客户，采购单据关联供应商，人事单据关联员工。同一家公司既买也卖时，保留两种业务身份和各自的编号。这样可以核对每张单据真正的交易对方。

## 客户的关联记录 {#what-hangs-off-the-customer-today}

- `customer_contacts` 保存联系人。指定新的主联系人时，同一客户的旧主联系人会被取消主标记。单据保留当时的联系人快照。
- `customer_products` 记录该客户使用的产品编号和协议价格。报价前检查对应产品和协议是否仍适用。
- `POST /leads/{id}/convert` 可把线索转为客户，带入联系人并选择是否创建商机。销售人员的 `crm.own` 不会因此获得任意主数据的管理权限。

若客户更换联系人或谈妥新价格，先核对新单是否采用新数据，再检查历史单据是否保留原来的快照。
