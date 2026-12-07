# Technical architecture

Vite serves a static React and TypeScript app. `App.tsx` leaves the landing image assets and section implementations intact. Query routes use lazy-loaded Consumer and ecosystem entry points and work on a static host without rewrite rules. The package uses Node 24 for local QA and CI.

`src/demo/order.ts` defines catalog, price totals in integer cents, eligibility and basic transitions. `src/ecosystem/domain.ts` applies actor and stage gates, station capacity, packaging checks, incident rules, financial status and receipt confirmation. `store.ts` persists schema v1 to localStorage and publishes changes through React external-store subscriptions plus browser storage events. A browser lock serializes writes where Web Locks is supported. The fallback rereads current state before applying the transition and is best effort across concurrent tabs.

Every order has a stable random identifier. Each accepted event includes its own ID, the order ID, expected next version, actor, timestamp and a typed action. Incident categories and recovery notes record reasons. Duplicates, stale or skipped versions, unavailable capacity and disallowed transitions leave state unchanged. Station availability is shared configuration. It gates ordering, staging and collection. Logistics and refund status are independent.

Only Consumer can confirm receipt. Aerial confirmation requires acknowledgement on the latest release version. Incidents block advancement. Receipt incidents revoke an existing release before progress can resume. A pre-pickup fallback updates modality with consumer consent and restarts logistics; event history remains available.

There is no server, role authentication, payment, real order routing or telemetry. Browser data is scoped to origin and profile and can be reset in the hub. The Consumer restart removes its active reference so the next order can start while preserving portal history. No account or personal details are requested; use fictional text in recovery notes.
