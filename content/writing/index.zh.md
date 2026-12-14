# 全部文章

这些文章讨论 Agent 参与决策后，企业软件的设计与实施会发生什么变化。查当前版本的操作步骤，请看[使用手册](../manual/index.md)。想从实例入手，可以先看[一个订单如何分给两个仓库](../scenarios/sales.md)。

## 当 Agent 开始操作企业

可以按顺序读下面的系列，也可以从目录直接进入本体论随笔和 FDE 随笔，了解企业如何表达业务事实，以及实施人员在现场需要做哪些判断。

1. [从一张工时单开始](01-it-started-with-a-timesheet.md)
2. [如果用 ERP 的主要是 Agent，软件要怎么写？](02-when-agents-use-erp.md)
3. [软件负责记录，Agent 负责逻辑](03-software-records-agents-decide.md)
4. [公司的规则，为什么不该是一堆 `if`](04-why-rules-should-not-be-if-statements.md)
5. [审批走到哪了，不一定是一个状态](05-workflow-position-is-not-a-status.md)
6. [Agent 会掉线，事情不能跟着丢](06-an-agent-can-disappear-the-work-cant.md)
7. [为什么还需要一个 Flow Runner](07-why-we-need-a-flow-runner.md)
8. [这一步，到底是谁做的？](08-who-actually-took-this-step.md)
9. [接口有了，Agent 为什么还是会用错？](09-the-api-exists-why-does-the-agent-still-get-it-wrong.md)
10. [商品名字对不上，先别让 Agent 猜](10-when-product-names-dont-match-dont-guess.md)
11. [给了通用对象，Agent 却绕开了已有的业务结构](11-custom-objects-bypassed-the-business-model.md)
12. [合同摘要写得很好，原文在哪里？](12-the-contract-summary-looks-good-where-is-the-original.md)
13. [算出缺料，不等于应该下采购单](13-a-material-shortage-is-not-a-purchase-decision.md)
14. [银行扣了一笔钱，系统里却有十张付款单](14-one-bank-debit-ten-payment-records.md)
15. [“还剩几天假”，为什么不是一个字段？](15-why-days-of-leave-left-isnt-a-field.md)
16. [货被占了，和货已经出库，是两件事](16-reserved-stock-hasnt-left-the-warehouse.md)
17. [把客户标成“经销商”，然后呢？](17-we-marked-a-customer-as-a-dealer-what-happens-next.md)
18. [定制化，为什么不能就是用户的一段话？](18-customization-starts-with-a-sentence.md)
19. [电商订单来了，改规则，还是改软件？](19-a-new-order-channel-doesnt-need-a-new-workflow-engine.md)
20. [只是加一句规则，原来的规矩怎么没了？](20-add-one-rule-dont-replace-the-rest.md)

系列之外：

- [AI 时代的 ERP，得重写，不是加个 Agent](ai-era-erp-needs-a-rewrite.md)
- [ERP/CRM 正在“隐身”](ai-native-erp-crm-market.md)

### 本体论随笔

- [本体论不是企业 AI 的地基](ontology/ontology-is-not-the-foundation-of-enterprise-ai.md)
- [本体建好的那天，它就开始过期](ontology/an-ontology-ages-from-the-day-its-built.md)
- [别再神化本体论](ontology/facts-before-relationship-labels.md)
- [面向对象都没玩明白，怎么敢把企业交给本体？](ontology/if-we-cant-get-objects-right-why-build-ontology.md)
- [知识图谱连了万条边，也读不懂一句人话](ontology/a-million-edges-cannot-read-a-sentence.md)
- [AI 都能画出企业地图了，为什么还要让它按地图走？](ontology/if-ai-can-draw-the-map-why-make-it-follow-the-map.md)
- [一辆车到底该拆成多少个对象？](ontology/how-many-objects-in-one-car.md)
- [轮胎今天成了对象，昨天上线的系统谁来收拾？](ontology/when-a-tire-becomes-an-object-who-fixes-yesterday.md)
- [老单据没记轮胎，补个本体就能补出过去？](ontology/a-new-ontology-cannot-invent-old-tires.md)
- [制度多了一个“除非”，昨天的审批怎么办？](ontology/one-unless-can-undo-yesterdays-answer.md)
- [本体不是做不出来，是后来没人敢改了](ontology/the-ontology-worked-until-nobody-dared-change-it.md)

### FDE 随笔

- [换张 FDE 名片，就成企业 AI 专家了？](fde/a-new-badge-does-not-make-an-ai-expert.md)
- [连成熟 ERP 都要扩展，改叫 FDE 就不用开发了？](fde/sap-needs-extensions-a-new-title-doesnt-remove-development.md)
- [AI 少写客户专用代码，现场的人反而得更懂业务](fde/less-customer-code-more-judgment.md)
- [不懂行业，凭什么自称企业 AI 专家？](fde/industry-veteran-not-model-operator.md)
- [连客户谁说了算都不知道，部署的是什么？](fde/you-dont-know-who-decides.md)
- [FDE 培训班，培训得出行业阅历吗？](fde/you-cant-train-experience-in-a-bootcamp.md)
- [真正的 FDE，普通公司养得起吗？](fde/can-an-ordinary-company-afford-a-real-fde.md)
- [低价中标的项目，拿什么养真正的 FDE？](fde/low-bid-projects-cannot-grow-real-fdes.md)
- [一个超级个体能救项目，救不了整套交付模式](fde/one-hero-is-not-a-delivery-model.md)
- [现场项目经理就叫现场项目经理，何必冒充 FDE？](fde/a-project-manager-is-not-a-fde-and-thats-fine.md)
