# ORYH

**ORYH records business facts. Your agent applies the business rules.**

ORYH is an open-source ERP and CRM for teams that work through AI agents.

An order for 12 units arrives. The east warehouse has 8 in stock and the west
warehouse has 10. A rule that requires a single shipment makes the agent flag
the shortage. Change the rule to “Use the east warehouse first, then send the
balance from the west.” The agent can now propose two shipments, 8 and 4.
The order still says 12. ORYH checks permissions and records each authorized
action so you can trace the shipments back to the order.

[Watch the order walkthrough](https://youtu.be/xmoYj1fPGxQ) ·
[Read about business rules](design/business-rules.md) ·
[View the source on GitHub](https://github.com/AIE-enginehub/Oryh)

<a id="running-it-yourself"></a>

## Start here

| What you want to do | Where to start |
|---|---|
| Explore a fictional company on your computer | [Run the local trial](manual/install.md) with prebuilt Docker images. No hosted account is required. |
| Use an existing ORYH account | [Connect Claude Code or Codex](manual/connect-agent.md) to your hosted workspace. |
| Set up your own ERP and CRM | Follow the [self-hosting manual](manual/index.md) from first boot through daily operations. |

## Try a read-only question

After you [connect your agent](manual/connect-agent.md), ask it to check the
workspace before it looks up any records.

> Which workspace am I connected to? Show one open invoice, its customer and
> the outstanding amount. If none is visible, say so. Do not change anything.

The local trial includes **Northwind Instruments**. Compare the answer with
the invoice in the console. For your own company, start with
[people, access and master data](manual/workspace.md).

## Design notes

Start with [business rules](design/business-rules.md) to see how a workspace
publishes policy. Read [capabilities and skills](design/capabilities-skills-api.md)
to learn how ORYH checks what each agent can do. For a transaction example,
see [receivables and payables](design/receivables-payables.md).

More [technical notes](https://github.com/AIE-enginehub/Oryh/tree/main/docs)
ship with the code. Open `/redoc` on a running instance for the API reference.

## Writing

*When agents start operating a business* — a series on where this came from
and why it is shaped the way it is.

1. [It Started with a Timesheet](writing/01-it-started-with-a-timesheet.md)
2. [What If the ERP User Is an Agent?](writing/02-when-agents-use-erp.md)
3. [Software Keeps the Records. Agents Handle the Logic.](writing/03-software-records-agents-decide.md)
4. [Why Company Rules Shouldn't Become a Pile of `if` Statements](writing/04-why-rules-should-not-be-if-statements.md)
5. [Workflow Position Isn't a Status](writing/05-workflow-position-is-not-a-status.md)
6. [An Agent Can Disappear. The Work Can't.](writing/06-an-agent-can-disappear-the-work-cant.md)
7. [Why Do We Need a Flow Runner?](writing/07-why-we-need-a-flow-runner.md)
8. [Who Actually Took This Step?](writing/08-who-actually-took-this-step.md)
9. [The API Exists. Why Does the Agent Still Get It Wrong?](writing/09-the-api-exists-why-does-the-agent-still-get-it-wrong.md)
10. [When Product Names Don't Match, Don't Guess](writing/10-when-product-names-dont-match-dont-guess.md)
11. [We Gave the Agent Custom Objects. It Bypassed the Business Model](writing/11-custom-objects-bypassed-the-business-model.md)
12. [The Contract Summary Looks Good. Where Is the Original?](writing/12-the-contract-summary-looks-good-where-is-the-original.md)
13. [A Material Shortage Is Not a Purchase Decision](writing/13-a-material-shortage-is-not-a-purchase-decision.md)
14. [One Bank Debit, Ten Payment Records](writing/14-one-bank-debit-ten-payment-records.md)
15. [Why “Days of Leave Left” Isn't a Field](writing/15-why-days-of-leave-left-isnt-a-field.md)
16. [Reserved Stock Hasn't Left the Warehouse](writing/16-reserved-stock-hasnt-left-the-warehouse.md)
17. [We Marked a Customer as a Dealer. What Happens Next?](writing/17-we-marked-a-customer-as-a-dealer-what-happens-next.md)
18. [Why Can't Customization Start With a Sentence?](writing/18-customization-starts-with-a-sentence.md)
19. [A New Order Channel](writing/19-a-new-order-channel-doesnt-need-a-new-workflow-engine.md)
20. [Add One Rule. Why Did the Others Disappear?](writing/20-add-one-rule-dont-replace-the-rest.md)

Outside the series:

- [ERP for the AI Era Needs a Rewrite, Not an Agent Add-on](writing/ai-era-erp-needs-a-rewrite.md)
- [ERP and CRM Are Fading into the Background](writing/ai-native-erp-crm-market.md)

### Ontology essays

- [Ontology Isn't the Foundation of Enterprise AI](writing/ontology/ontology-is-not-the-foundation-of-enterprise-ai.md)
- [An Ontology Starts Aging the Day It's Built](writing/ontology/an-ontology-ages-from-the-day-its-built.md)
- [Stop Worshipping Ontology](writing/ontology/facts-before-relationship-labels.md)
- [We Still Struggle with Objects. Why Bet Enterprise AI on an Ontology?](writing/ontology/if-we-cant-get-objects-right-why-build-ontology.md)
- [A Million Edges Still Cannot Read a Sentence](writing/ontology/a-million-edges-cannot-read-a-sentence.md)
- [If AI Can Draw the Company's Map, Why Make It Follow the Map?](writing/ontology/if-ai-can-draw-the-map-why-make-it-follow-the-map.md)
- [How Many Objects Are There in One Car?](writing/ontology/how-many-objects-in-one-car.md)
- [A Tire Becomes an Object Today. Who Fixes Yesterday's System?](writing/ontology/when-a-tire-becomes-an-object-who-fixes-yesterday.md)
- [Old Repair Records Have No Tire IDs. Can a New Ontology Invent Them?](writing/ontology/a-new-ontology-cannot-invent-old-tires.md)
- [One “Unless” in the Policy. What Happens to Yesterday's Approvals?](writing/ontology/one-unless-can-undo-yesterdays-answer.md)
- [The Ontology Worked. Then Nobody Dared Change It.](writing/ontology/the-ontology-worked-until-nobody-dared-change-it.md)

### FDE essays

- [Does an FDE Badge Make You an Enterprise AI Expert?](writing/fde/a-new-badge-does-not-make-an-ai-expert.md)
- [Even Mature ERP Needs Extensions. Does Calling Someone an FDE Remove Development?](writing/fde/sap-needs-extensions-a-new-title-doesnt-remove-development.md)
- [Less Customer-Specific Code, More Judgment on Site](writing/fde/less-customer-code-more-judgment.md)
- [Industry Experience Is Not a Model-Operator Certificate](writing/fde/industry-veteran-not-model-operator.md)
- [If You Do Not Know Who Decides, What Exactly Are You Deploying?](writing/fde/you-dont-know-who-decides.md)
- [Can an FDE Bootcamp Teach Industry Experience?](writing/fde/you-cant-train-experience-in-a-bootcamp.md)
- [Can an Ordinary Company Afford a Real FDE?](writing/fde/can-an-ordinary-company-afford-a-real-fde.md)
- [What Pays for a Real FDE on a Low-Bid Project?](writing/fde/low-bid-projects-cannot-grow-real-fdes.md)
- [One Hero Can Save a Project. That Is Not a Delivery Model.](writing/fde/one-hero-is-not-a-delivery-model.md)
- [A Project Manager Is Not an FDE. That Is Fine.](writing/fde/a-project-manager-is-not-a-fde-and-thats-fine.md)
