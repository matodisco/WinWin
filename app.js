
/* Foods Win Win - App JS */
const store = {
  products: [
    {id:1, name:"Sandía por gajos (500g)", cat:"Frutas y Verduras", price:3800, oldPrice:5200, expiry:"2025-09-26", shop:"Disco", img:"🍉", lote:"A14-26", distancia:1.2},
    {id:2, name:"Peras Pack x 2", cat:"Frutas y Verduras", price:1500, oldPrice:2400, expiry:"2025-09-25", shop:"Disco", img:"🍐", lote:"B07-25", distancia:1.2},
    {id:3, name:"Leche entera 1L", cat:"Lácteos", price:1290, oldPrice:1800, expiry:"2025-09-28", shop:"Carrefour", img:"🥛", lote:"L-921", distancia:2.0},
    {id:4, name:"Pan del día (bolsa)", cat:"Panadería", price:950, oldPrice:1400, expiry:"2025-09-24", shop:"La Panera", img:"🥖", lote:"P-322", distancia:0.6},
    {id:5, name:"Galletas surtidas 300g", cat:"Almacén", price:1100, oldPrice:1700, expiry:"2025-10-01", shop:"Disco", img:"🍪", lote:"G-1101", distancia:1.2},
    {id:6, name:"Yogur firme 190g", cat:"Lácteos", price:650, oldPrice:980, expiry:"2025-09-27", shop:"Disco", img:"🧉", lote:"Y-551", distancia:1.2},
  ],
  cart: [],
  shopSelection: null,
  payment: {method:"Visa *1234"},
  membership: {active:true, price: 799}
};

// Load from localStorage
(function initStore(){
  const saved = localStorage.getItem("ww_state");
  if(saved){
    const s = JSON.parse(saved);
    Object.assign(store, s);
  }
})();

function persist(){
  localStorage.setItem("ww_state", JSON.stringify(store));
}

function addToCart(id){
  const item = store.products.find(p=>p.id===id);
  const existing = store.cart.find(c=>c.id===id);
  if(existing){ existing.qty += 1; }
  else{ store.cart.push({id:item.id, name:item.name, price:item.price, img:item.img, lote:item.lote, shop:item.shop, qty:1}); }
  toast("Agregado al carrito");
  persist();
  updateCartBadge();
}

function removeFromCart(id){
  store.cart = store.cart.filter(c=>c.id!==id);
  persist();
}

function cartTotals(){
  const subtotal = store.cart.reduce((s,i)=>s+i.price*i.qty,0);
  const taxes = Math.round(subtotal*0.24);
  const total = subtotal + taxes;
  return {subtotal, taxes, total};
}

function updateCartBadge(){
  const badge = document.querySelector('[data-cart-badge]');
  if(badge){ badge.textContent = store.cart.reduce((s,i)=>s+i.qty,0); }
}

// UI helpers
function money(n){ return "$ " + n.toLocaleString("es-AR"); }
function daysTo(dateStr){
  const ms = new Date(dateStr) - new Date();
  return Math.ceil(ms/86400000);
}
function toast(msg){
  const el = document.createElement("div");
  el.textContent = msg;
  el.style.cssText = "position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#0aa84f;color:#fff;padding:10px 14px;border-radius:12px;box-shadow:0 10px 20px rgba(0,0,0,.3);z-index:9999";
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),1500);
}

// ------- INDEX renderers -------
function renderCatalog(){
  const grid = document.querySelector("[data-grid]");
  if(!grid) return;
  grid.innerHTML = "";
  const q = (document.querySelector("[data-search]")?.value || "").toLowerCase();
  store.products
    .filter(p => p.name.toLowerCase().includes(q))
    .forEach(p=>{
      const d = daysTo(p.expiry);
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div class="cover">
           <div class="pill">vence en ${d}d • lote ${p.lote}</div>
           <div style="font-size:54px">${p.img}</div>
        </div>
        <div class="content">
          <div style="font-size:14px;color:#9aa3b5">${p.shop} • ${p.distancia} Km</div>
          <strong>${p.name}</strong>
          <div class="price-row">
            <div>
              <div class="price">${money(p.price)}</div>
              <div class="old">${money(p.oldPrice)}</div>
            </div>
            <button class="btn" data-add="${p.id}">Agregar</button>
          </div>
        </div>`;
      grid.appendChild(card);
    });
  grid.querySelectorAll("[data-add]").forEach(btn => btn.addEventListener("click", e=>{
    addToCart(parseInt(e.currentTarget.getAttribute("data-add")));
  }));
}

// ---------- CHECKOUT page ----------
function renderCheckout(){
  const list = document.querySelector("[data-cart-list]");
  if(!list) return;
  list.innerHTML = "";
  if(store.cart.length===0){
    list.innerHTML = `<div class="notice">Tu carrito está vacío. Volvé al inicio para sumar productos.</div>`;
  }else{
    store.cart.forEach(item=>{
      const li = document.createElement("div");
      li.className = "card";
      li.innerHTML = `
        <div class="content" style="display:grid;grid-template-columns:48px 1fr auto;gap:10px;align-items:center">
          <div style="font-size:28px">${item.img}</div>
          <div>
            <strong>${item.name}</strong>
            <div style="color:#9aa3b5;font-size:12px">Lote ${item.lote} • ${item.shop}</div>
          </div>
          <div>
            <div>${money(item.price)}</div>
            <button class="btn secondary" data-remove="${item.id}" style="margin-top:6px">Quitar</button>
          </div>
        </div>
      `;
      list.appendChild(li);
    });
  }
  // totals
  const t = cartTotals();
  document.querySelector("[data-subtotal]").textContent = money(t.subtotal);
  document.querySelector("[data-taxes]").textContent = money(t.taxes);
  document.querySelector("[data-total]").textContent = money(t.total);
  // selections
  document.querySelector("[data-shop]").textContent = store.shopSelection ? `${store.shopSelection.name}` : "Elegí un punto de retiro";
  document.querySelector("[data-pay]").textContent = store.payment.method;
  list.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click", e=>{
    removeFromCart(parseInt(e.currentTarget.getAttribute("data-remove")));
    renderCheckout();
    updateCartBadge();
  }));
}

function applyPromo(code){
  const input = document.querySelector("[data-promo]");
  if(!input) return;
  const val = input.value.trim().toUpperCase();
  if(val==="WIN10"){
    const t = cartTotals();
    const discount = Math.round(t.subtotal*0.10);
    document.querySelector("[data-taxes]").textContent = money(t.taxes);
    document.querySelector("[data-total]").textContent = money(t.subtotal + t.taxes - discount);
    toast("Código aplicado: -10% en subtotal");
  }else{
    toast("Código inválido");
  }
}

// ---------- BOOKING / store selection ----------
const stores = [
  {id:"disco-pinamar", name:"Supermercado Disco - Pinamar", rating:4.8, reviews:500, distance:1.2, addr:"Av. Shaw 1234, Pinamar"},
  {id:"carrefour-mdr", name:"Carrefour Market - Mar de Ostende", rating:4.5, reviews:390, distance:2.4, addr:"San Martín 98, Ostende"},
  {id:"panera", name:"La Panera - Valeria del Mar", rating:4.7, reviews:210, distance:0.9, addr:"Av. Espora 555, Valeria"}
];

function renderBooking(){
  const list = document.querySelector("[data-store-list]");
  if(!list) return;
  list.innerHTML = "";
  stores.forEach(s=>{
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="content">
        <strong>${s.name}</strong>
        <div style="color:#9aa3b5;font-size:13px">${s.addr}</div>
        <div style="color:#9aa3b5;font-size:13px">⭐ ${s.rating} (${s.reviews} reseñas) • ${s.distance} Km</div>
        <button class="btn" data-pick="${s.id}" style="margin-top:8px">Seleccionar</button>
      </div>
    `;
    list.appendChild(card);
  });
  list.querySelectorAll("[data-pick]").forEach(b=>b.addEventListener("click", e=>{
    const id = e.currentTarget.getAttribute("data-pick");
    store.shopSelection = stores.find(x=>x.id===id);
    persist();
    toast("Punto de retiro seleccionado");
    setTimeout(()=>{ window.location.href = "checkout.html"; }, 600);
  }));
}

// ---------- Modal content for Mission/Vision/Values ----------
function openAbout(){
  const m = document.querySelector("#about");
  if(!m) return;
  m.classList.add("show");
}
function closeAbout(){
  document.querySelectorAll(".modal").forEach(m=>m.classList.remove("show"));
}

// ---------- QR (fake) ----------
function showQR(){
  const code = "WINWIN-" + Math.random().toString(36).slice(2,8).toUpperCase();
  const m = document.querySelector("#qr");
  if(!m) return;
  m.querySelector("[data-qr-code]").textContent = code;
  m.classList.add("show");
}

// Initialize per page
document.addEventListener("DOMContentLoaded", ()=>{
  updateCartBadge();
  renderCatalog();
  renderCheckout();
  renderBooking();
  const search = document.querySelector("[data-search]");
  if(search){ search.addEventListener("input", renderCatalog); }
  const promoBtn = document.querySelector("[data-apply-promo]");
  if(promoBtn){ promoBtn.addEventListener("click", applyPromo); }
  document.querySelectorAll("[data-open-about]").forEach(b=>b.addEventListener("click", openAbout));
  document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click", closeAbout));
  const qrBtn = document.querySelector("[data-show-qr]");
  if(qrBtn){ qrBtn.addEventListener("click", showQR); }
});
