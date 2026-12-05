# Product Strategy v0.1
Independent concept, not affiliated with iFood.
Vision: Making cities feel closer.
Value proposition: choose the best feasible route, not necessarily the shortest.
Principles: safety first, transparency, accessibility, human-centered logistics, operational resilience.

## MVP proposal
One fictional hub-to-hub corridor with ground pickup and final-mile rider. Consumer checkout eligibility and ETA, order tracking, exception resolution; restaurant order queue and packaging/handoff; operations dashboard with simulated events; rider handoff and support as lightweight flows. Preserve existing landing page as launch communication.
Non-goals: aircraft control, real dispatch, real payments, autonomous routing, direct balcony delivery, nationwide rollout.

## Priorities
P0 eligibility and safety gating, clear delivery promise, shared order state, handoff acknowledgement, ground fallback or cancellation/refund, accessible status.
P1 restaurant queue, rider handoff, operational incident queue and audit trail.
P2 comparative analytics and advanced capacity planning.
All priorities provisional pending research.

## Hypotheses and measurement
H1 eligible corridors improve on-time delivery: delivered within promised window / delivered eligible orders; compare matched ground baseline.
H2 transparent tracking reduces uncertainty: support contacts per 100 orders and task comprehension.
H3 coordinated handoff reduces waiting: median and p90 handoff duration, rider earnings per active hour as guardrail.
H4 fallback preserves trust: recovery completion rate, cancellation/refund rate, food quality complaints.
Guardrails: no dispatch when eligibility/safety unknown; safety incidents, accessibility task success, rider compensation, privacy. No numeric targets until baseline is established. No real results claimed.
## Decision gates
Validate corridor assumptions and stakeholder needs before high fidelity; test prototype tasks with participants; document findings and changes. Production requires operator/regulatory review, data integration and commercial validation.
## Technical direction
React/TypeScript/Vite existing app. Separate demo routes and shared typed state machine; synthetic data explicitly labeled; no real aircraft or orders. Keep landing page unchanged during discovery.
