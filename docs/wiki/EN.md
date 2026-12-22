# Faverton · English guide

[Wiki](README.md) · [Français](FR.md) · [View register](Modules.md) · [Network](Network.md)

A visitor could stay in a yurt, attend an artist’s workshop and eat herbs grown on the farm. Those three activities would draw on the same water, electricity and staff. Faverton’s design links them so the team can identify shared needs before committing to a site or capacity. The [Normandy project](../en/PROJECT_CONTEXT.md) is a proposal. The working website demonstrates the design. It does not establish that the farm is operating.

## Architecture

| Layer | What works today | Where to look |
|---|---|---|
| Navigation | Vite builds a React application. A visitor chooses a language and one of five areas, then selects a numbered marker or follows the tour. | [Application](../../src/main.jsx) · [Dependencies](../../package.json) |
| Scene | React Three Fiber renders the Three.js landscape, buildings and equipment. A camera move frames the chosen subject beside its information panel. | [Landscape](../../src/Landscape.jsx) · [Camera](../../src/Closeup.js) · [Walk](../../src/Walk.js) |
| Content | The area and local marker number select a bilingual entry. The map and still tour use the same content. Without WebGL, a saved image replaces the live close-up. | [Entries](../../src/modules.js) · [Markers](../../src/ModulePins.jsx) · [Display](../../src/Display.jsx) |
| Services | The service catalogue includes an illustrative solar calculation. Booking, payment and customer accounts remain proposed. | [Services](../../src/Services.jsx) |

The [17 views](Modules.md) tell stories. The [resource graph](../../RESOURCE_FLOWS.json) describes dependencies. For example, the accommodation view covers both tiny houses and yurts. Each has its own wastewater links. A visitor count attached to accommodation cannot simply be assigned to both.

The graph contains 38 planned, seven conditional and three conceptual nodes. Aquaponics, saffron and microalgae are conceptual. Microalgae has no recorded connections. All 48 scene anchors are empty. The [view register](Modules.md) suggests correspondences for review. Keep graph IDs stable when translating labels or changing marker order.

## Resource flows

Read a link from supplier to recipient. Solid arrows below mean planned and dotted arrows mean conditional. Status belongs to each link independently of the status of either endpoint. All 118 quantities are unspecified. Counting links cannot establish self-sufficiency.

```mermaid
flowchart LR
  solar[Solar panels] --> hub[Energy hub]
  hub --> kitchen[Restaurant]
  crops[Hydroponics] --> kitchen
  kitchen --> waste[Organic waste]
  waste -.-> digester[HomeBiogas]
  digester --> gas[Biogas]
  gas --> kitchen
  gas -.-> generator[Compatible generator]
  generator -.-> hub
```

- **Energy.** Solar, wind and river power feed the hub. Compare generation with loads over the same period before allowing for storage, export or EV charging. HomeBiogas supplies gas for cooking. Electricity would require gas treatment, sufficient supply and a compatible generator.
- **Water.** Keep rainwater, greywater and blackwater separate. The proposed rainwater and greywater routes each require treatment and checks for the intended use before storage or irrigation. Blackwater requires a sanitation review. Its graph link to the digester is an unresolved option, not permission to connect it.
- **Food and nutrients.** Produce can go to the kitchen, shop or processing. Packaging connects processed goods to distribution. Organic residues may go to composting or digestion. Validate digestate quality and permitted crop uses before counting it as a nutrient supply.
- **People and learning.** Visitors enter through stays, training, food and events. Training also receives knowledge from production systems. The [network](Network.md) distinguishes a knowledge transfer from electricity delivered to the same destination.

[Full input and output catalogue](../en/MODULES.md)

## Business model

Build a [scenario](../en/BUSINESS_MODEL.md) from units sold. Track harvest by product and sales channel, nights sold by lodging type, meals served, coworking subscriptions and workshop places. Allocate produce used in meals before estimating retail supply. Treat fish, electricity exports and charging as contingent opportunities. Keep grants, investment and crowdfunding separate from operating revenue.

**Worked example.** The proposed [World Culture Festival](../en/CULTURAL_FESTIVAL.md) would feature a different country twice a month, for 24 weekends a year. Friday dinner, three Saturday meals and two Sunday meals make six meals per guest across two nights. For *N* package guests, reserve *6N* meals and *2N* guest-nights. Record package sales once. Count only separately purchased extras as additional revenue. Check kitchen capacity, rooms, artist fees, staffing and waste collection before offering dates. Countries, dates, prices and capacity remain open.

## Roadmap

| Stage | Evidence needed to proceed |
|---|---|
| 1 · Map the scene | Review every suggested match, record a scene anchor or an explicit reason for leaving the node unmapped, and retest navigation. |
| 2 · Explore flows | Connect the graph to the scene. Verify independent filters, directional particles, dashed conditional links, inputs and outputs, accessible legend, reduced motion and a non-WebGL list. |
| 3 · Plan services | Add missing services and a festival calendar with country, menu, artists, dates and booking state. Leave availability unconfirmed until supplied. |
| 4 · Validate the farm | Document energy balance, grid and charging conditions, generator compatibility, water tests, sanitation and digestate review. |
| 5 · Decide on release | Compare seasonal demand with staff, food, energy and capital costs. Document permits, test mobile and desktop, and obtain approval before production. |

[Source roadmap](../en/ROADMAP.md) · [Back to wiki](README.md)
