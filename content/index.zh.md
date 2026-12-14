# ORYH

**软件记录事实，业务逻辑交给 Agent。**

ORYH 是一套开源 ERP 和 CRM。员工通过自己常用的 AI Agent 处理业务。

客户下单 12 件，东仓有 8 件，西仓有 10 件。如果公司要求一仓发齐，Agent 会提示单仓库存不足。把规则改成「东仓优先，不足的部分由西仓补发」，Agent 就能提出两张出库单，东仓发 8 件，西仓发 4 件。原订单仍是 12 件。ORYH 校验每次操作的权限，记录实际创建的单据，让你能从出库单追溯到订单。

[观看订单演示](https://youtu.be/xmoYj1fPGxQ) · [了解业务规则](design/business-rules.md) · [在 GitHub 查看源码](https://github.com/AIE-enginehub/Oryh)

## 从哪里开始

| 你想做什么 | 第一步 |
|---|---|
| 在电脑上体验一家虚拟公司 | [用预构建镜像启动本地试用](manual/install.md)，无需注册托管账号。 |
| 连接已有的 ORYH 托管账号 | [让 Claude Code 或 Codex 接入工作区](manual/connect-agent.md)。 |
| 为公司自建 ERP 和 CRM | 跟着[自托管手册](manual/index.md)完成首次启动、人员授权和日常运维。 |

## 让 Agent 查第一张发票 {#first-invoice}

[接入 Agent](manual/connect-agent.md) 后，先让它确认工作区，再查一张单据。

> 我连接的是哪个工作区？找一张还有未收款项的销售发票，告诉我客户名称和未收金额。如果看不到符合条件的发票，请直接说明。不要修改任何记录。

本地试用默认使用 **Northwind Instruments** 演示公司。打开控制台里的发票，核对 Agent 给出的客户和金额。准备接入自己的公司时，先[设置人员、权限和主数据](manual/workspace.md)。

## 设计说明

从[业务规则](design/business-rules.md)了解如何在工作区发布规则。
[权限与技能](design/capabilities-skills-api.md)介绍 ORYH 如何校验 Agent 的操作权限。
[应收与应付](design/receivables-payables.md)以发票、付款和结算为例说明交易记录的设计。
这些设计文档目前以英文提供。

更多[技术文档](https://github.com/AIE-enginehub/Oryh/tree/main/docs)随代码发布。
在运行中的实例上打开 `/redoc` 即可查看 API 文档。

## 文章

《当 Agent 开始操作企业：ORYH 的设计探索》—— 关于它从哪儿来、为什么长成这样。

1. [从一张工时单开始](writing/01-it-started-with-a-timesheet.md)
2. [如果用 ERP 的主要是 Agent，软件要怎么写？](writing/02-when-agents-use-erp.md)
3. [软件负责记录，Agent 负责逻辑](writing/03-software-records-agents-decide.md)
4. [公司的规则，为什么不该是一堆 `if`](writing/04-why-rules-should-not-be-if-statements.md)
5. [审批走到哪了，不一定是一个状态](writing/05-workflow-position-is-not-a-status.md)
6. [Agent 会掉线，事情不能跟着丢](writing/06-an-agent-can-disappear-the-work-cant.md)
7. [为什么还需要一个 Flow Runner](writing/07-why-we-need-a-flow-runner.md)
8. [这一步，到底是谁做的？](writing/08-who-actually-took-this-step.md)
9. [接口有了，Agent 为什么还是会用错？](writing/09-the-api-exists-why-does-the-agent-still-get-it-wrong.md)
10. [商品名字对不上，先别让 Agent 猜](writing/10-when-product-names-dont-match-dont-guess.md)
11. [给了通用对象，Agent 却绕开了已有的业务结构](writing/11-custom-objects-bypassed-the-business-model.md)
12. [合同摘要写得很好，原文在哪里？](writing/12-the-contract-summary-looks-good-where-is-the-original.md)
13. [算出缺料，不等于应该下采购单](writing/13-a-material-shortage-is-not-a-purchase-decision.md)
14. [银行扣了一笔钱，系统里却有十张付款单](writing/14-one-bank-debit-ten-payment-records.md)
15. [“还剩几天假”，为什么不是一个字段？](writing/15-why-days-of-leave-left-isnt-a-field.md)
16. [货被占了，和货已经出库，是两件事](writing/16-reserved-stock-hasnt-left-the-warehouse.md)
17. [把客户标成“经销商”，然后呢？](writing/17-we-marked-a-customer-as-a-dealer-what-happens-next.md)
18. [定制化，为什么不能就是用户的一段话？](writing/18-customization-starts-with-a-sentence.md)
19. [电商订单来了，改规则，还是改软件？](writing/19-a-new-order-channel-doesnt-need-a-new-workflow-engine.md)
20. [只是加一句规则，原来的规矩怎么没了？](writing/20-add-one-rule-dont-replace-the-rest.md)

系列之外：

- [AI 时代的 ERP，得重写，不是加个 Agent](writing/ai-era-erp-needs-a-rewrite.md)
- [ERP/CRM 正在“隐身”](writing/ai-native-erp-crm-market.md)

### 本体论随笔

- [本体论不是企业 AI 的地基](writing/ontology/ontology-is-not-the-foundation-of-enterprise-ai.md)
- [本体建好的那天，它就开始过期](writing/ontology/an-ontology-ages-from-the-day-its-built.md)
- [别再神化本体论](writing/ontology/facts-before-relationship-labels.md)
- [面向对象都没玩明白，怎么敢把企业交给本体？](writing/ontology/if-we-cant-get-objects-right-why-build-ontology.md)
- [知识图谱连了万条边，也读不懂一句人话](writing/ontology/a-million-edges-cannot-read-a-sentence.md)
- [AI 都能画出企业地图了，为什么还要让它按地图走？](writing/ontology/if-ai-can-draw-the-map-why-make-it-follow-the-map.md)
- [一辆车到底该拆成多少个对象？](writing/ontology/how-many-objects-in-one-car.md)
- [轮胎今天成了对象，昨天上线的系统谁来收拾？](writing/ontology/when-a-tire-becomes-an-object-who-fixes-yesterday.md)
- [老单据没记轮胎，补个本体就能补出过去？](writing/ontology/a-new-ontology-cannot-invent-old-tires.md)
- [制度多了一个“除非”，昨天的审批怎么办？](writing/ontology/one-unless-can-undo-yesterdays-answer.md)
- [本体不是做不出来，是后来没人敢改了](writing/ontology/the-ontology-worked-until-nobody-dared-change-it.md)

### FDE 随笔

- [换张 FDE 名片，就成企业 AI 专家了？](writing/fde/a-new-badge-does-not-make-an-ai-expert.md)
- [连成熟 ERP 都要扩展，改叫 FDE 就不用开发了？](writing/fde/sap-needs-extensions-a-new-title-doesnt-remove-development.md)
- [AI 少写客户专用代码，现场的人反而得更懂业务](writing/fde/less-customer-code-more-judgment.md)
- [不懂行业，凭什么自称企业 AI 专家？](writing/fde/industry-veteran-not-model-operator.md)
- [连客户谁说了算都不知道，部署的是什么？](writing/fde/you-dont-know-who-decides.md)
- [FDE 培训班，培训得出行业阅历吗？](writing/fde/you-cant-train-experience-in-a-bootcamp.md)
- [真正的 FDE，普通公司养得起吗？](writing/fde/can-an-ordinary-company-afford-a-real-fde.md)
- [低价中标的项目，拿什么养真正的 FDE？](writing/fde/low-bid-projects-cannot-grow-real-fdes.md)
- [一个超级个体能救项目，救不了整套交付模式](writing/fde/one-hero-is-not-a-delivery-model.md)
- [现场项目经理就叫现场项目经理，何必冒充 FDE？](writing/fde/a-project-manager-is-not-a-fde-and-thats-fine.md)
