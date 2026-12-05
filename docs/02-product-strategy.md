# Product Strategy v0.1
Independent concept, not affiliated with iFood.
Vision: Making cities feel closer.
Value proposition: direct restaurant-to-consumer aerial delivery without intermediate courier handoffs, where safe and feasible.
Principles: safety first, transparency, accessibility, human-centered logistics, operational resilience.

## MVP proposal
One fictional eligible restaurant-to-consumer service area, with restaurant collection station and safe consumer receiving location. Consumer checkout eligibility and ETA, order tracking, exception resolution; restaurant order queue and packaging/handoff; operations dashboard with simulated events; consumer receiving confirmation and support as lightweight flows. Preserve existing landing page as launch communication.
Non-goals: aircraft control, real dispatch, real payments, autonomous routing, unvalidated balcony or residential landing, nationwide rollout.

## Priorities
P0 eligibility and safety gating, clear delivery promise, shared order state, restaurant collection and consumer receipt acknowledgement, ground fallback or cancellation/refund, accessible status.
P1 restaurant queue, station readiness and receiving flow, operational incident queue and audit trail.
P2 comparative analytics and advanced capacity planning.
All priorities provisional pending research.

## Hypotheses and measurement
H1 eligible corridors improve on-time delivery: delivered within promised window / delivered eligible orders; compare matched ground baseline.
H2 transparent tracking reduces uncertainty: support contacts per 100 orders and task comprehension.
H3 direct transport reduces intermediate handling and waiting: compare total fulfillment time and collection/receipt duration against matched conventional and multimodal baselines; evaluate workforce impacts.
H4 fallback preserves trust: recovery completion rate, cancellation/refund rate, food quality complaints.
Guardrails: no dispatch when eligibility/safety unknown; safety incidents, accessibility task success, rider compensation, privacy. No numeric targets until baseline is established. No real results claimed.
## Decision gates
Validate direct service area, receiving mechanism and station assumptions and stakeholder needs before high fidelity; test prototype tasks with participants; document findings and changes. Production requires operator/regulatory review, data integration and commercial validation.
## Technical direction
React/TypeScript/Vite existing app. Separate demo routes and shared typed state machine; synthetic data explicitly labeled; no real aircraft or orders. Keep landing page unchanged during discovery.

## Owner-approved direction
Direct Drone Delivery is the core concept. No mandatory ground courier or intermediate hub. Ground delivery is a separate optional recovery alternative with customer consent. Aircraft operations and receiving mechanism are conceptual, not validated; no actual flight control. Safety eligibility must fail closed. Evaluate station capacity, failed receipt, return-to-base, weather, payload, noise, privacy, accessibility and regulatory constraints before high fidelity. No claim of commercial or regulatory feasibility.
