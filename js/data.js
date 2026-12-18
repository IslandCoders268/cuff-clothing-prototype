/* Sample data only. Names, prices and colours are placeholders until the sit-down.
   Data format (whiteboard): one GRAPHIC is assigned to many GARMENTS.
   Each (graphic + garment) assignment is one sellable ITEM. Accessories are dropship items. */
window.STORE = {
  brand: "CRUFF CLOTHING",            // placeholder: branding scope still open
  tagline: "Custom streetwear. Graphic design.",
  usdToXcd: 2.7,                      // EC dollar peg
  garments: ["T-Shirt", "Long Sleeve", "Hoodie", "Sweater", "Polo", "Jacket"],
  sizes: ["S", "M", "L", "XL", "XXL"],
  graphics: [
    { id: "g1", name: "Signature Mark", color: "#222222", text: "#ffffff", note: "Company signature logo" },
    { id: "g2", name: "Graphic 02",     color: "#b03a2e", text: "#ffffff", note: "Sample graphic" },
    { id: "g3", name: "Graphic 03",     color: "#1e6f50", text: "#ffffff", note: "Sample graphic" }
  ],
  // sellable print-on-demand items: graphic x garment (7 items)
  items: [
    { id: "p1", graphic: "g1", garment: "T-Shirt",     price: 30 },
    { id: "p2", graphic: "g1", garment: "Long Sleeve", price: 38 },
    { id: "p3", graphic: "g1", garment: "Hoodie",      price: 60 },
    { id: "p4", graphic: "g2", garment: "T-Shirt",     price: 30 },
    { id: "p5", graphic: "g2", garment: "Polo",        price: 40 },
    { id: "p6", graphic: "g3", garment: "T-Shirt",     price: 30 },
    { id: "p7", graphic: "g3", garment: "Sweater",     price: 55 }
  ],
  // dropship accessories (3 items) -> 10 items total
  accessories: [
    { id: "a1", name: "Cap",          color: "#5d6d7e", price: 22, eta: "Supplier ETA: TBD" },
    { id: "a2", name: "Tote Bag",     color: "#af7a2e", price: 18, eta: "Supplier ETA: TBD" },
    { id: "a3", name: "Phone Case",   color: "#6c3483", price: 15, eta: "Supplier ETA: TBD" }
  ],
  countries: ["Antigua and Barbuda", "St. Lucia", "Barbados", "Dominica", "St. Kitts and Nevis",
              "Jamaica", "Trinidad and Tobago", "United States", "United Kingdom", "Canada", "Other"],
  // placeholder shipping, real rates depend on supplier and agent (open question)
  shipping: { "Antigua and Barbuda": 5, _default: 15 }
};
