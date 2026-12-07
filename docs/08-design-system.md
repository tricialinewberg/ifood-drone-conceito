# Design System and developer handoff

The [interactive catalog](../src/ecosystem/DesignSystem.tsx) is available at `/?demo=design`. Storybook provides status, variants, controls and a composed order example with the axe addon.

| Foundation | Code |
| --- | --- |
| Page and brand primitives | `src/styles/tokens.css` |
| Consumer semantic tokens and responsive components | `src/demo/consumer.css` |
| Portals, navigation and data display | `src/ecosystem/ecosystem.css` |
| Iconography | Lucide paired with labels; redundant icons are decorative |
| Type and layout | Inherited system-compatible type, fluid headings, 16 px baseline gap and portal columns from 832 px |
| Focus and motion | 3 px focus outline, native form controls, reduced-motion preference and 44 px primary targets |

## Components and contracts

| Component/pattern | Anatomy and props | Interaction and accessibility |
| --- | --- | --- |
| `NextButton` | Label in `children`, `onClick`, optional `disabled` | Use one primary action per step; explain unavailable options nearby |
| `Stepper` | `name`, `quantity`, `full`, `change` | Increase/decrease controls have product-specific names and announce quantity |
| `DetailDialog` | `title`, `close`, `children` | Native modal semantics, Escape and focus restoration by the calling flow |
| `Summary` | `cart`, `modality`, optional `children` | Reads integer-cent totals from the domain, separates fee and subtotal |
| `Status` | `order` | Neutral, warning and received variants use explicit language as well as color |
| `Metric` | `label`, `value`, optional `detail` | Use inside a definition list and qualify measured vs. synthetic values |
| `EventHistory` | `history` | Reverse chronological list includes actor, timestamp and version |
| `Alert`, `Empty` | Context and appropriate next step in `children` | Alerts are announced. Empty results remain readable without urgency |
| `Navigation` | `active` route | Direct links, visible current page, keyboard skip link and native locale selector |
| Table, filter and pagination | Native headers, labeled filter controls, row select, incremental reveal | Preserve text in cells and allow local table scrolling |
| Forms and feedback | Native input, select, checkbox, radio, switch and textarea | Use label and fieldset semantics; irreversible demo reset has an explicit confirmation |
| Map, timeline and chart | Text legend, ordered steps and native meter with count | Keep operational facts available independently of the graphic |

Use in-context examples for checkout, tracking, preparation, fleet monitoring, incident recovery and responsive navigation. Keep ephemeral statuses local to the component and validate business actions in the domain. Use native disclosure over a custom tooltip when explanatory content is important. Add skeletons or additional primitives only when a product need justifies them.

For future Figma synchronization, mirror primitive and semantic token names, component variants and the documented prop contracts. Version token changes with affected stories and update app examples. No Figma library has been created.
