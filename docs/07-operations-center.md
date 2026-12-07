# Drone Operations Center

Open `/?demo=operations`. The overview counts active, in-transit, queued and completed orders, open incidents and free station slots. Use the queue filters to scope the schematic map and select an order by its ID. The map represents Casa do Sabor, Aurora station and Casa Jardim. The same destination and status appear as text.

Record simulated pickup, start of transport and safe release. The consumer independently confirms receipt. Route, locations and fleet battery are fictional. Aircraft identifiers and associations are illustrative projections from active orders.

## Incident workflow

| Scenario | Available when | Recovery |
| --- | --- | --- |
| Station unavailable | Preparation or ready for pickup | Enable the station before recording recovery |
| Incompatible packaging | Preparation or ready for pickup | Return to preparation and clear the checklist |
| Weather interruption | Active aerial order | Record a simulated assessment; resume the applicable step |
| Receiving area unavailable or recipient absent | In transit or awaiting receipt | Require a new release if already released |
| Receipt unconfirmed | Awaiting receipt | Revoke release and require another release |
| Cancellation | Interrupted order, requested by consumer | Operations can record completion of the simulated refund |

The incident view filters by severity and retains the event history after resolution. Incident state is visible in Consumer and Restaurant. Operations writes a short fictional decision note. Consumer can explicitly accept conventional delivery only before collection.

## Analytics

Metrics describe this local synthetic session. Delivery duration comes from order placement to consumer receipt. On-time compares this duration against the maximum quoted window. Preparation and pickup durations exclude orders that changed path through recovery. Rates divide affected orders by orders placed, except recovery which divides by interrupted orders. Rating averages submitted ratings only. A dash represents missing observations.
