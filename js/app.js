(function () {
  const S = window.STORE;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const page = document.body.dataset.page;

  /* ---------- state (localStorage) ---------- */
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const getCart = () => load("cruff_cart", []);
  const setCart = (c) => { save("cruff_cart", c); renderHeader(); };
  const getCur = () => load("cruff_cur", "USD");

  const graphic = (id) => S.graphics.find((g) => g.id === id);
  // every sellable thing resolved to one shape
  function product(id) {
    const it = S.items.find((i) => i.id === id);
    if (it) { const g = graphic(it.graphic); return { id, name: g.name + " " + it.garment, price: it.price, color: g.color, text: g.text, sized: true, kind: "print-on-demand" }; }
    const a = S.accessories.find((x) => x.id === id);
    return a ? { id, name: a.name, price: a.price, color: a.color, text: "#ffffff", sized: false, kind: "dropship", eta: a.eta } : null;
  }
  function money(usd) {
    return getCur() === "XCD" ? "EC$" + (usd * S.usdToXcd).toFixed(2) : "US$" + usd.toFixed(2);
  }

  /* ---------- header / footer ---------- */
  function renderHeader() {
    const n = getCart().reduce((s, l) => s + l.qty, 0);
    const link = (href, key, label) => `<a href="${href}" class="${page === key ? "active" : ""}">${label}</a>`;
    $("#site-header").innerHTML = `
      <div class="banner">Prototype v1: sample data, no payment is taken.</div>
      <header class="site"><div class="wrap">
        <a class="logo" href="index.html">${esc(S.brand)}</a>
        <nav>${link("index.html", "home", "Graphics")}${link("accessories.html", "accessories", "Accessories")}</nav>
        <select id="cur" aria-label="Currency"><option>USD</option><option>XCD</option></select>
        <a class="cart-link" href="cart.html">Cart (${n})</a>
      </div></header>`;
    $("#cur").value = getCur();
    $("#cur").onchange = (e) => { save("cruff_cur", e.target.value); location.reload(); };
  }
  $("#site-footer").innerHTML = `<footer><div class="wrap">Prototype v1 for client review. 3 pages: Graphics, Accessories, Cart and checkout.</div></footer>`;
  renderHeader();

  /* ---------- product dialog (carousel + options + add to cart) ---------- */
  const dlg = document.createElement("dialog");
  document.body.appendChild(dlg);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  // spec: { title, note, variants: [{ id, label }] }
  function openProduct(spec) {
    let vi = 0, si = 0, size = null, qty = 1;
    function draw() {
      const v = spec.variants[vi], p = product(v.id);
      const slides = p.sized
        ? [{ bg: "#d9d9d9", fg: "#111111", t: "Item: " + v.label, s: "Item shown first" },
           { bg: p.color, fg: p.text, t: spec.title, s: "Graphic on " + v.label }]
        : [{ bg: p.color, fg: p.text, t: p.name, s: "Photo 1" },
           { bg: "#d9d9d9", fg: "#111111", t: p.name, s: "Photo 2" }];
      si = Math.min(si, slides.length - 1);
      const sl = slides[si];
      dlg.innerHTML = `
        <button class="close" aria-label="Close">&times;</button>
        <div class="pd">
          <div class="carousel">
            <div class="slide" style="background:${sl.bg};color:${sl.fg}">${esc(sl.t)}<small>${esc(sl.s)}</small></div>
            <button class="arrow l" aria-label="Previous">&#8592;</button>
            <button class="arrow r" aria-label="Next">&#8594;</button>
            <div class="dots">${slides.map((_, i) => `<i class="${i === si ? "on" : ""}"></i>`).join("")}</div>
          </div>
          <div>
            <h3 style="margin-top:0">${esc(p.name)}</h3>
            <div class="muted">${esc(spec.note || "")}</div>
            <div class="price">${money(p.price)}</div>
            ${spec.variants.length > 1 ? `<div class="field"><label>Garment</label><div class="opts" id="vopts">${spec.variants.map((x, i) => `<button data-i="${i}" class="${i === vi ? "on" : ""}">${esc(x.label)}</button>`).join("")}</div></div>` : ""}
            ${p.sized ? `<div class="field"><label>Size</label><div class="opts" id="sopts">${S.sizes.map((s) => `<button data-s="${s}" class="${s === size ? "on" : ""}">${s}</button>`).join("")}</div></div>` : `<div class="muted">${esc(p.eta || "")} (dropship, ships from supplier)</div>`}
            <div class="field qty"><label>Quantity</label><button id="qm">-</button> <b id="qv">${qty}</b> <button id="qp">+</button></div>
            <button class="primary" id="add">Add to cart</button>
            <div class="msg" id="msg"></div>
          </div>
        </div>`;
      $(".close", dlg).onclick = () => dlg.close();
      $(".arrow.l", dlg).onclick = () => { si = (si + slides.length - 1) % slides.length; draw(); };
      $(".arrow.r", dlg).onclick = () => { si = (si + 1) % slides.length; draw(); };
      dlg.querySelectorAll("#vopts button").forEach((b) => b.onclick = () => { vi = +b.dataset.i; si = 0; draw(); });
      dlg.querySelectorAll("#sopts button").forEach((b) => b.onclick = () => { size = b.dataset.s; draw(); });
      $("#qm", dlg).onclick = () => { qty = Math.max(1, qty - 1); $("#qv", dlg).textContent = qty; };
      $("#qp", dlg).onclick = () => { qty = Math.min(10, qty + 1); $("#qv", dlg).textContent = qty; };
      $("#add", dlg).onclick = () => {
        if (p.sized && !size) { $("#msg", dlg).innerHTML = '<span class="err">Pick a size first.</span>'; return; }
        const cart = getCart(), key = v.id + "|" + (p.sized ? size : "");
        const line = cart.find((l) => l.key === key);
        if (line) line.qty += qty; else cart.push({ key, id: v.id, size: p.sized ? size : "", qty });
        setCart(cart);
        $("#msg", dlg).textContent = "Added to cart.";
      };
    }
    draw();
    dlg.showModal();
  }

  /* ---------- PAGE: graphics (home) ---------- */
  if (page === "home") {
    $("#hero").innerHTML = `<h1>${esc(S.brand)}</h1><p>${esc(S.tagline)}</p>`;
    let filter = "All";
    const garmentsUsed = S.garments.filter((g) => S.items.some((i) => i.garment === g));
    function drawGrid() {
      $("#chips").innerHTML = ["All", ...garmentsUsed].map((g) => `<button class="chip ${g === filter ? "on" : ""}" data-g="${g}">${g}</button>`).join("");
      $("#chips").querySelectorAll("button").forEach((b) => b.onclick = () => { filter = b.dataset.g; drawGrid(); });
      const list = S.graphics.filter((g) => filter === "All" || S.items.some((i) => i.graphic === g.id && i.garment === filter));
      $("#grid").innerHTML = list.map((g) => {
        const its = S.items.filter((i) => i.graphic === g.id);
        return `<button class="card" data-id="${g.id}">
          <div class="img" style="background:${g.color};color:${g.text}">${esc(g.name)}</div>
          <div class="meta"><b>${esc(g.name)}</b><span class="muted">${its.map((i) => i.garment).join(", ")}</span><br>from ${money(Math.min(...its.map((i) => i.price)))}</div></button>`;
      }).join("") || "<p>No graphics for this garment.</p>";
      $("#grid").querySelectorAll(".card").forEach((c) => c.onclick = () => {
        const g = graphic(c.dataset.id);
        openProduct({ title: g.name, note: g.note, variants: S.items.filter((i) => i.graphic === g.id).map((i) => ({ id: i.id, label: i.garment })) });
      });
    }
    drawGrid();
  }

  /* ---------- PAGE: accessories ---------- */
  if (page === "accessories") {
    $("#grid").innerHTML = S.accessories.map((a) => `
      <button class="card" data-id="${a.id}"><div class="img" style="background:${a.color};color:#fff">${esc(a.name)}</div>
      <div class="meta"><b>${esc(a.name)}</b><span class="muted">${esc(a.eta)}</span><br>${money(a.price)}</div></button>`).join("");
    $("#grid").querySelectorAll(".card").forEach((c) => c.onclick = () => {
      const a = S.accessories.find((x) => x.id === c.dataset.id);
      openProduct({ title: a.name, note: "Dropship accessory", variants: [{ id: a.id, label: a.name }] });
    });
  }

  /* ---------- PAGE: cart + checkout + tracking ---------- */
  if (page === "cart") {
    const STAGES = ["Order received", "Sent to supplier", "Shipped by supplier", "At local shipping agent", "Ready for delivery / collection"];
    const shipCost = (country) => S.shipping[country] ?? S.shipping._default;
    const orders = () => load("cruff_orders", {});

    $("#country").innerHTML = S.countries.map((c) => `<option>${c}</option>`).join("");

    function drawCart() {
      const cart = getCart();
      const sub = cart.reduce((s, l) => s + product(l.id).price * l.qty, 0);
      const ship = cart.length ? shipCost($("#country").value) : 0;
      $("#lines").innerHTML = cart.length ? `<table><tr><th>Item</th><th>Size</th><th>Qty</th><th>Total</th><th></th></tr>${cart.map((l, i) => {
        const p = product(l.id);
        return `<tr><td><span class="sw" style="background:${p.color}"></span>${esc(p.name)}<br><span class="muted">${p.kind}</span></td><td>${esc(l.size || "-")}</td>
          <td class="qty"><button data-m="${i}">-</button> ${l.qty} <button data-p="${i}">+</button></td><td>${money(p.price * l.qty)}</td><td><button data-r="${i}">Remove</button></td></tr>`;
      }).join("")}</table>` : "<p>Your cart is empty. <a href='index.html'>Browse graphics</a></p>";
      $("#sum").innerHTML = `<div><span>Subtotal</span><span>${money(sub)}</span></div>
        <div><span>Shipping (placeholder)</span><span>${money(ship)}</span></div>
        <div class="total"><span>Total</span><span>${money(sub + ship)}</span></div>`;
      $("#place").disabled = !cart.length;
      $("#lines").querySelectorAll("[data-m]").forEach((b) => b.onclick = () => { const c = getCart(); c[+b.dataset.m].qty = Math.max(1, c[+b.dataset.m].qty - 1); setCart(c); drawCart(); });
      $("#lines").querySelectorAll("[data-p]").forEach((b) => b.onclick = () => { const c = getCart(); c[+b.dataset.p].qty = Math.min(10, c[+b.dataset.p].qty + 1); setCart(c); drawCart(); });
      $("#lines").querySelectorAll("[data-r]").forEach((b) => b.onclick = () => { const c = getCart(); c.splice(+b.dataset.r, 1); setCart(c); drawCart(); });
    }
    $("#country").onchange = drawCart;
    drawCart();

    function drawTrack(no) {
      const o = orders()[no];
      if (!o) { $("#track-out").innerHTML = '<span class="err">Order number not found on this device.</span>'; return; }
      // prototype: stage advances with time since order (1 stage per 10 seconds) to demo the status view
      const stage = Math.min(STAGES.length - 1, Math.floor((Date.now() - o.at) / 10000));
      $("#track-out").innerHTML = `<p><b>${esc(no)}</b> for ${esc(o.name)}, ${esc(o.method)}</p><ul class="steps">${STAGES.map((s, i) => `<li class="${i <= stage ? "done" : ""}">${s}</li>`).join("")}</ul><p class="muted">Demo only: advances every 10 seconds. Real tracking would come from the supplier.</p>`;
    }

    $("#form").onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target), req = ["name", "email", "phone", "address"];
      $("#form-err").textContent = "";
      for (const k of req) if (!String(f.get(k) || "").trim()) { $("#form-err").textContent = "Fill in all required fields."; return; }
      if (!/^\S+@\S+\.\S+$/.test(f.get("email"))) { $("#form-err").textContent = "Enter a valid email."; return; }
      const cart = getCart();
      if (!cart.length) return;
      const no = "CRF-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      const o = orders();
      o[no] = { at: Date.now(), name: f.get("name"), method: f.get("method"), country: f.get("country"), lines: cart };
      save("cruff_orders", o);
      setCart([]);
      $("#checkout").hidden = true;
      $("#done").hidden = false;
      $("#done-no").textContent = no;
      $("#track-no").value = no;
      drawTrack(no);
    };
    $("#track-go").onclick = () => drawTrack($("#track-no").value.trim().toUpperCase());
  }
})();
