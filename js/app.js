"use strict";

/* ---------- Data ---------- */
const COLORS = {
  sand: "#d9c3a0", sage: "#9caf88", navy: "#1f2d4a", black: "#1b1b1b",
  white: "#f4f1ec", rose: "#d98b9a", olive: "#6b6b3a", denim: "#4a6fa5", rust: "#b5532c",
};

const PRODUCTS = [
  { id: 1,  name: "Summer Bliss (2-piece set)",     category: "Dresses",  price: 289, sizes: ["XS","S","M","L"],     colors: ["sand","sage","navy"],   type: "dress", image: "images/id1.jpg" },
  { id: 2,  name: "Strawberry Milk (Satin Halter Lace Ruffle Mini Dress)",     category: "Dresses",  price: 349, sizes: ["S","M","L"],          colors: ["rose"],  type: "dress", image: "images/id2.jpg" },
  { id: 3,  name: "Metallic Heart (Cotton Tee)",  category: "Tops",     price: 79,  sizes: ["XS","S","M","L","XL"], colors: ["white","black"], type: "tee", image: "images/id3.jpg" },
  { id: 4,  name: "Blue Hour (Ribbed Knit Top)",      category: "Tops",     price: 119, sizes: ["XS","S","M"],         colors: ["navy"], type: "tee", image: "images/id4.jpg" },
  { id: 5,  name: "NewJeans (Wide-Leg Denim)",    category: "Bottoms",  price: 199, sizes: ["S","M","L","XL"],     colors: ["denim","navy"],  type: "trousers", image: "images/id5.jpg" },
  { id: 6,  name: "HighKey (High-Rise Denim)",      category: "Bottoms",  price: 229, sizes: ["XS","S","M","L"],     colors: ["denim","black"],        type: "trousers", image: "images/id6.jpg" },
  { id: 7,  name: "Glam (Midi Skirt)",   category: "Bottoms",  price: 169, sizes: ["XS","S","M","L"],     colors: ["olive","navy"],  type: "skirt", image: "images/id7.jpg" },
  { id: 8,  name: "Work Core (Tailored Blazer)",      category: "Outerwear",price: 459, sizes: ["S","M","L"],          colors: ["black"],  type: "jacket", image: "images/id8.jpg" },
  { id: 9,  name: "DooDle (Quilted Light Jacket)", category: "Outerwear",price: 389, sizes: ["M","L","XL"],         colors: ["navy","rust","black","sage"], type: "jacket", image: "images/id9.jpg" },
  { id: 10, name: "Comfy (Oversized TShirt)",      category: "Tops",     price: 139, sizes: ["S","M","L","XL"],     colors: ["white"], type: "tee", image: "images/id10.jpg" },
  { id: 11, name: "#SWAG (Cargo Trousers)",       category: "Bottoms",  price: 209, sizes: ["S","M","L"],          colors: ["olive","sand","sage"], type: "trousers", image: "images/id11.jpg" },
  { id: 12, name: "Plaid (Maxi Shirt Dress)",     category: "Dresses",  price: 319, sizes: ["XS","S","M","L","XL"], colors: ["black","white", "rust"], type: "dress", image: "images/id12.jpg" },
];

const SIZE_ORDER = ["XS", "S", "M", "L", "XL"];
const CATEGORIES = [...new Set(PRODUCTS.map(p => p.category))];
const ALL_COLORS = Object.keys(COLORS).filter(c => PRODUCTS.some(p => p.colors.includes(c)));

const FREE_SHIPPING_THRESHOLD = 300;
const SHIPPING_FEE = 25;
const VAT_RATE = 0.05;
const STORAGE_KEY = "atelier-rose-cart-v1";

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const money = n => "AED " + n.toFixed(2);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* Simple garment illustrations so the demo needs no image files */
const SHAPES = {
  dress:    '<path d="M45 8h30l-4 22 22 100H27L49 30z"/><path d="M50 8q10 14 20 0" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>',
  tee:      '<path d="M40 10l-30 18 12 20 14-8v78h48V40l14 8 12-20-30-18q-10 12-20 0z"/>',
  trousers: '<path d="M32 8h56l8 124H67L60 56l-7 76H24z"/><path d="M32 22h56" stroke="rgba(0,0,0,.18)" stroke-width="2"/>',
  skirt:    '<path d="M42 10h36l24 120H18z"/><path d="M42 10h36" stroke="rgba(0,0,0,.2)" stroke-width="3"/>',
  jacket:   '<path d="M38 8l-26 18 6 40 12-4v68h60V62l12 4 6-40-26-18-22 20z"/><path d="M60 28v100" stroke="rgba(0,0,0,.2)" stroke-width="2"/>',
};

function garment(type, colorKey) {
  const fill = COLORS[colorKey] || "#ccc";
  return `<svg viewBox="0 0 120 140" role="img" aria-label="${cap(colorKey)} ${type}"><g fill="${fill}" stroke="rgba(0,0,0,.12)" stroke-width="1.5" stroke-linejoin="round">${SHAPES[type]}</g></svg>`;
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("show"), 2000);
}

/* ---------- State ---------- */
const filters = { category: null, sizes: new Set(), colors: new Set(), maxPrice: 600, search: "", sort: "featured" };

let cart = loadCart();

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(raw)) return [];
    // keep only entries that still match a real product
    return raw.filter(i => PRODUCTS.some(p => p.id === i.id) && i.qty > 0);
  } catch {
    return [];
  }
}
function saveCart() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch { /* storage may be blocked */ }
}

/* ---------- Filters UI ---------- */
function buildFilters() {
  const catBox = $("#filter-category");
  catBox.innerHTML = "";
  ["All", ...CATEGORIES].forEach(c => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = c;
    b.dataset.cat = c;
    b.setAttribute("aria-pressed", String((c === "All" && !filters.category) || filters.category === c));
    catBox.appendChild(b);
  });

  const sizeBox = $("#filter-size");
  sizeBox.innerHTML = "";
  SIZE_ORDER.forEach(s => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = s;
    b.dataset.size = s;
    b.setAttribute("aria-pressed", String(filters.sizes.has(s)));
    sizeBox.appendChild(b);
  });

  const colBox = $("#filter-color");
  colBox.innerHTML = "";
  ALL_COLORS.forEach(c => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch";
    b.style.background = COLORS[c];
    b.title = cap(c);
    b.dataset.color = c;
    b.setAttribute("aria-label", cap(c));
    b.setAttribute("aria-pressed", String(filters.colors.has(c)));
    colBox.appendChild(b);
  });
}

function toggleSet(set, value) { set.has(value) ? set.delete(value) : set.add(value); }

$("#filter-category").addEventListener("click", e => {
  const b = e.target.closest("[data-cat]");
  if (!b) return;
  filters.category = b.dataset.cat === "All" ? null : b.dataset.cat;
  buildFilters(); render();
});
$("#filter-size").addEventListener("click", e => {
  const b = e.target.closest("[data-size]");
  if (!b) return;
  toggleSet(filters.sizes, b.dataset.size);
  buildFilters(); render();
});
$("#filter-color").addEventListener("click", e => {
  const b = e.target.closest("[data-color]");
  if (!b) return;
  toggleSet(filters.colors, b.dataset.color);
  buildFilters(); render();
});
$("#filter-price").addEventListener("input", e => {
  filters.maxPrice = Number(e.target.value);
  $("#price-out").textContent = "AED " + filters.maxPrice;
  render();
});
$("#search").addEventListener("input", e => { filters.search = e.target.value.trim().toLowerCase(); render(); });
$("#sort").addEventListener("change", e => { filters.sort = e.target.value; render(); });
$("#clear-filters").addEventListener("click", () => {
  filters.category = null; filters.sizes.clear(); filters.colors.clear();
  filters.maxPrice = 600; filters.search = ""; filters.sort = "featured";
  $("#filter-price").value = 600; $("#price-out").textContent = "AED 600";
  $("#search").value = ""; $("#sort").value = "featured";
  buildFilters(); render();
});
$("#filters-toggle").addEventListener("click", e => {
  const panel = $("#filters-panel");
  const open = panel.classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", String(open));
});

/* ---------- Product grid ---------- */
function visibleProducts() {
  let list = PRODUCTS.filter(p =>
    (!filters.category || p.category === filters.category) &&
    (filters.sizes.size === 0 || p.sizes.some(s => filters.sizes.has(s))) &&
    (filters.colors.size === 0 || p.colors.some(c => filters.colors.has(c))) &&
    p.price <= filters.maxPrice &&
    (!filters.search || (p.name + " " + p.category).toLowerCase().includes(filters.search))
  );
  switch (filters.sort) {
    case "price-asc":  list = [...list].sort((a, b) => a.price - b.price); break;
    case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
    case "name":       list = [...list].sort((a, b) => a.name.localeCompare(b.name)); break;
  }
  return list;
}

function render() {
  const grid = $("#product-grid");
  const list = visibleProducts();
  grid.innerHTML = "";
  list.forEach((p, i) => grid.appendChild(productCard(p, i)));
  $("#result-count").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
  $("#empty").hidden = list.length > 0;
}

function productCard(p, index) {
  // If the user filtered by size/colour, preselect a matching option
  const sizeSel = p.sizes.find(s => filters.sizes.has(s)) || p.sizes[0];
  const colorSel = p.colors.find(c => filters.colors.has(c)) || p.colors[0];
  const state = { size: sizeSel, color: colorSel };

  const card = document.createElement("article");
  card.className = "card";
  card.style.animationDelay = Math.min(index, 8) * 40 + "ms";

  const art = document.createElement("div");
  art.className = "art";
  art.innerHTML = p.image
    ? `<img src="${p.image}" alt="${p.name}" loading="lazy">`
    : garment(p.type, state.color);

  const body = document.createElement("div");
  body.className = "card-body";
  body.innerHTML = `<p class="cat">${p.category}</p><h3>${p.name}</h3><p class="price">${money(p.price)}</p>`;

  const sizes = document.createElement("div");
  sizes.className = "opts";
  sizes.setAttribute("role", "group");
  sizes.setAttribute("aria-label", `Size for ${p.name}`);
  p.sizes.forEach(s => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = s;
    b.setAttribute("aria-pressed", String(s === state.size));
    b.addEventListener("click", () => {
      state.size = s;
      sizes.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    });
    sizes.appendChild(b);
  });

  const colors = document.createElement("div");
  colors.className = "opts";
  colors.setAttribute("role", "group");
  colors.setAttribute("aria-label", `Colour for ${p.name}`);
  p.colors.forEach(c => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "swatch"; b.style.background = COLORS[c];
    b.title = cap(c); b.setAttribute("aria-label", cap(c));
    b.setAttribute("aria-pressed", String(c === state.color));
    b.addEventListener("click", () => {
      state.color = c;
      if (!p.image) art.innerHTML = garment(p.type, c);
      colors.querySelectorAll(".swatch").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    });
    colors.appendChild(b);
  });

  const add = document.createElement("button");
  add.type = "button"; add.className = "btn"; add.textContent = "Add to cart";
  add.addEventListener("click", () => addToCart(p.id, state.size, state.color));

  body.append(sizes, colors, add);
  card.append(art, body);
  return card;
}

/* ---------- Cart ---------- */
function addToCart(id, size, color) {
  const existing = cart.find(i => i.id === id && i.size === size && i.color === color);
  if (existing) existing.qty += 1; else cart.push({ id, size, color, qty: 1 });
  saveCart(); renderCart();
  const p = PRODUCTS.find(x => x.id === id);
  toast(`${p.name} (${size}, ${cap(color)}) added`);
  const badge = $("#cart-count");
  badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump");
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart(); renderCart();
}

function calcTotals() {
  const subtotal = cart.reduce((sum, i) => sum + PRODUCTS.find(p => p.id === i.id).price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const vat = (subtotal + shipping) * VAT_RATE;
  return { subtotal, shipping, vat, total: subtotal + shipping + vat };
}

function renderCart() {
  const list = $("#cart-items");
  list.innerHTML = "";
  cart.forEach((item, idx) => {
    const p = PRODUCTS.find(x => x.id === item.id);
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <div class="thumb${p.image ? " has-photo" : ""}">${
        p.image
          ? `<img src="${p.image}" alt="" loading="lazy">`
          : garment(p.type, item.color)
      }</div>

      <div>
        <h3>${p.name}</h3>
        <small>Size ${item.size} · ${cap(item.color)} · ${money(p.price)}</small>
        <div class="qty">
          <button type="button" aria-label="Decrease quantity" data-act="dec">&minus;</button>
          <span aria-live="polite">${item.qty}</span>
          <button type="button" aria-label="Increase quantity" data-act="inc">+</button>
        </div>
      </div>
      <div>
        <div class="line-total">${money(p.price * item.qty)}</div>
        <button type="button" class="remove" data-act="rm">Remove</button>
      </div>`;
    li.addEventListener("click", e => {
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "inc") changeQty(idx, 1);
      if (act === "dec") changeQty(idx, -1);
      if (act === "rm") changeQty(idx, -item.qty);
    });
    list.appendChild(li);
  });

  const count = cart.reduce((n, i) => n + i.qty, 0);
  $("#cart-count").textContent = count;
  $("#cart-empty").hidden = cart.length > 0;
  $("#cart-totals").hidden = cart.length === 0;
  $("#checkout").disabled = cart.length === 0;
  $("#clear-cart").hidden = cart.length === 0;

  const t = calcTotals();
  $("#t-sub").textContent = money(t.subtotal);
  $("#t-ship").textContent = t.shipping === 0 ? "Free" : money(t.shipping);
  $("#t-vat").textContent = money(t.vat);
  $("#t-total").textContent = money(t.total);
}

/* ---------- Drawer ---------- */
function setDrawer(open) {
  $("#cart-drawer").classList.toggle("open", open);
  $("#cart-drawer").setAttribute("aria-hidden", String(!open));
  $("#overlay").hidden = !open;
  $("#cart-toggle").setAttribute("aria-expanded", String(open));
  if (open) $("#cart-close").focus(); else $("#cart-toggle").focus();
}
$("#cart-toggle").addEventListener("click", () => setDrawer(true));
$("#cart-close").addEventListener("click", () => setDrawer(false));
$("#overlay").addEventListener("click", () => setDrawer(false));
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#overlay").hidden) setDrawer(false); });
$("#clear-cart").addEventListener("click", () => { cart = []; saveCart(); renderCart(); });
/* ---------- Order confirmation popup ---------- */
const orderDialog = $("#order-dialog");

$("#checkout").addEventListener("click", () => {
  if (!cart.length) return;
  const t = calcTotals();
  const items = cart.reduce((n, i) => n + i.qty, 0);

  // fill the popup before the cart is emptied
  $("#order-no").textContent = "#AR-" + Date.now().toString(36).toUpperCase().slice(-6);
  $("#order-items").textContent = `${items} item${items === 1 ? "" : "s"}`;
  $("#order-total").textContent = money(t.total);

  cart = []; saveCart(); renderCart();
  setDrawer(false);               // delete this line if you'd rather keep the cart open behind the popup
  orderDialog.showModal();
});

$("#order-ok").addEventListener("click", () => orderDialog.close());
$("#order-x").addEventListener("click", () => orderDialog.close());
// clicking the dark area outside the window closes it too
orderDialog.addEventListener("click", e => { if (e.target === orderDialog) orderDialog.close(); });

/* ---------- Init ---------- */
//home page category tiles
const params = new URLSearchParams(location.search);
const catParam = params.get("category");
if (CATEGORIES.includes(catParam)) filters.category = catParam;

buildFilters();
render();
renderCart();

// Support the cart link on other pages: shop.html#cart
if (location.hash === "#cart") setDrawer(true);