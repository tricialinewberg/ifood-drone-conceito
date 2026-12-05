# UX Architecture & Business Rules
Independent direct delivery concept | v0.1

## Experiences
Consumer: address eligibility, checkout delivery option, confirmation, tracking timeline, receiving instructions, receipt, exception resolution and support.
Restaurant: order queue, order detail, packaging checklist, station readiness, collection acknowledgement, exceptions.
Operations: overview, simulated order detail, capacity and eligibility status, incident queue, recovery decision record and audit timeline. No aircraft control or real telemetry.

## Shared lifecycle
draft → eligibility_checked → confirmed → preparing → ready_for_collection → collected → in_transit → awaiting_receipt → delivered.
Branches: unavailable, delayed, recovery_required, cancelled, refund_pending, refunded. Refund is separate financial status in implementation. Unknown receipt cannot become delivered automatically. Aircraft return is separate operational status, not customer delivery status.
Events carry order ID, event ID, timestamp, actor, reason and version. Duplicate events ignored; stale events rejected; no invalid state jumps. Simulated data only.

## Business rules
BR01 Unknown safety or eligibility blocks drone selection and dispatch.
BR02 Revalidate capacity and eligibility before confirmation and collection.
BR03 Show price and ETA before consent; no silent modality or price change.
BR04 Packaging and station readiness required before collection.
BR05 No intermediate courier in direct journey; ground fallback is a separate option requiring consent.
BR06 Receipt only after verified safe availability and receipt evidence; never prompt approaching active aircraft.
BR07 Incident decisions are operator-managed; customer sees status and next steps.
BR08 Cancellation/refund policy provisional; no real money.
BR09 Accessible status text, keyboard support, reduced motion, no color-only feedback.
BR10 Synthetic demo data clearly labeled; minimize personal data.

## MVP acceptance
Happy path across all three views; unavailable address; packaging failure; weather interruption; absent consumer; unknown receipt; fallback consent; cancellation/refund simulation. All views reflect same order state. No real flight controls. Preserve existing landing page and disclaimer.
## Open decisions
Receiving mechanism, station ownership, eligibility criteria, capacity model, price and refund policy, operational permissions, workforce impacts. Validate before claiming feasibility.
