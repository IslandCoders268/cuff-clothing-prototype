# Iteration 1: functional prototype (v1 showcase, Fri 18 Dec 2026)

Vanilla HTML/CSS/JS, no build step, no dependencies. Plain colours, sample data only.
Open `src/index.html` in a browser (or serve `src/`, e.g. `python -m http.server`).

## Pages (3, per the client's "three at most")
| File | Purpose |
| :--- | :--- |
| `index.html` | Brand hero first (signature name), then the graphics gallery (design first), garment filter. |
| `accessories.html` | Dropship accessories. |
| `cart.html` | Cart, checkout form, order confirmation, order tracking. |

## Functionality extracted from the 11 Dec meeting
- Brand and signature logo seen first on landing.
- Data model: one graphic assigned to many garments; each assignment is a sellable item (`src/js/data.js`).
- Gallery shows the design first; click it, then choose the garment it comes on.
- Per-item carousel with left/right arrows: item first, then the graphic on the item (Trapstar reference).
- Garment filter, size and quantity picker, cart (persisted in the browser), currency switch USD/XCD.
- 10 items total (7 print-on-demand + 3 dropship), as a placeholder split.
- Checkout collects an individual shipping address for any country (international buyers).
- Delivery choice includes collecting from a local shipping agent in Antigua.
- Order tracking by order number (demo: stages advance on a timer; real data would come from the supplier).

## Placeholders, not decisions
Brand name, prices, graphics, garments, shipping rates, payment methods, supplier ETAs, XCD rate (2.7 peg).
Nothing is stored on a server and no payment is taken.

## Open questions this prototype lets the client answer
One page vs 3 pages; 10 items total vs 10 per category; which items are dropship vs print-on-demand;
branding scope; payment methods and currency; shipping and delivery to Antigua.
