const cart = document.querySelector(".cart-pill");
const buyButtons = document.querySelectorAll(".product-card .buy-row button");
const cards = document.querySelectorAll(".product-card");
const CART_KEY = "duarte-pimbalhadas-cart";

const money = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "EUR"
});

let cartItems = loadCart();

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
}

function parsePrice(text) {
  return Number(text.replace("€", "").replace(",", ".").trim());
}

function cartCount() {
  return cartItems.reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal() {
  return cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCartBadge() {
  if (cart) cart.textContent = `Cesto ${cartCount()}`;
}

function createCartDrawer() {
  if (document.querySelector(".cart-drawer")) return;

  document.body.insertAdjacentHTML("beforeend", `
    <div class="cart-overlay" data-cart-close></div>
    <aside class="cart-drawer" aria-hidden="true" aria-label="Carrinho de compras">
      <div class="cart-head">
        <div>
          <p class="eyebrow">Cesto oficial</p>
          <h2>As tuas pimbalhadas</h2>
        </div>
        <button class="cart-close" type="button" aria-label="Fechar carrinho" data-cart-close>×</button>
      </div>
      <div class="cart-list"></div>
      <div class="cart-empty">
        <strong>O cesto está mais vazio que prato de tremoços no fim da festa.</strong>
        <a class="primary-btn" href="produtos.html">Ver produtos</a>
      </div>
      <div class="cart-summary">
        <div><span>Total</span><strong class="cart-total">0,00€</strong></div>
        <button class="checkout-btn" type="button">Finalizar à Pimbalhadas</button>
        <button class="clear-cart" type="button">Limpar cesto</button>
      </div>
    </aside>
  `);

  document.querySelectorAll("[data-cart-close]").forEach((element) => {
    element.addEventListener("click", closeCart);
  });

  document.querySelector(".clear-cart").addEventListener("click", () => {
    cartItems = [];
    saveCart();
    updateCartBadge();
    renderCart();
  });

  document.querySelector(".checkout-btn").addEventListener("click", () => {
    const checkout = document.querySelector(".checkout-btn");
    checkout.textContent = "Pedido quase a sair do café";
    checkout.animate(
      [
        { transform: "scale(1) rotate(0deg)" },
        { transform: "scale(1.04) rotate(-1deg)" },
        { transform: "scale(1) rotate(0deg)" }
      ],
      { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
  });
}

function openCart() {
  createCartDrawer();
  renderCart();
  document.body.classList.add("cart-open");
  document.querySelector(".cart-drawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.body.classList.remove("cart-open");
  const drawer = document.querySelector(".cart-drawer");
  if (drawer) drawer.setAttribute("aria-hidden", "true");
}

function renderCart() {
  createCartDrawer();
  const list = document.querySelector(".cart-list");
  const empty = document.querySelector(".cart-empty");
  const summary = document.querySelector(".cart-summary");
  const total = document.querySelector(".cart-total");

  list.innerHTML = cartItems.map((item) => `
    <article class="cart-item">
      <div class="cart-thumb">${item.short}</div>
      <div>
        <h3>${item.name}</h3>
        <p>${money.format(item.price)} · qtd. ${item.qty}</p>
        <div class="cart-actions">
          <button type="button" data-cart-dec="${item.id}">−</button>
          <button type="button" data-cart-inc="${item.id}">+</button>
          <button type="button" data-cart-remove="${item.id}">Remover</button>
        </div>
      </div>
    </article>
  `).join("");

  empty.hidden = cartItems.length > 0;
  summary.hidden = cartItems.length === 0;
  total.textContent = money.format(cartTotal());

  list.querySelectorAll("[data-cart-inc]").forEach((button) => {
    button.addEventListener("click", () => changeQty(button.dataset.cartInc, 1));
  });
  list.querySelectorAll("[data-cart-dec]").forEach((button) => {
    button.addEventListener("click", () => changeQty(button.dataset.cartDec, -1));
  });
  list.querySelectorAll("[data-cart-remove]").forEach((button) => {
    button.addEventListener("click", () => removeItem(button.dataset.cartRemove));
  });
}

function changeQty(id, delta) {
  cartItems = cartItems
    .map((item) => item.id === id ? { ...item, qty: item.qty + delta } : item)
    .filter((item) => item.qty > 0);
  saveCart();
  updateCartBadge();
  renderCart();
}

function removeItem(id) {
  cartItems = cartItems.filter((item) => item.id !== id);
  saveCart();
  updateCartBadge();
  renderCart();
}

buyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    const name = card.querySelector("h3").textContent.trim();
    const price = parsePrice(card.querySelector(".buy-row strong").textContent);
    const short = card.querySelector(".mockup span")?.textContent.trim().split(/\s+/)[0] || "DP";
    const id = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
    const existing = cartItems.find((item) => item.id === id);

    if (existing) {
      existing.qty += 1;
    } else {
      cartItems.push({ id, name, price, short, qty: 1 });
    }

    saveCart();
    updateCartBadge();
    button.textContent = "No cesto";
    button.animate(
      [
        { transform: "scale(1) rotate(0deg)" },
        { transform: "scale(1.12) rotate(-3deg)" },
        { transform: "scale(1) rotate(0deg)" }
      ],
      { duration: 360, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
    openCart();
  });
});

if (cart) {
  cart.addEventListener("click", (event) => {
    event.preventDefault();
    openCart();
  });
}

const reveal = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      reveal.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

cards.forEach((card) => reveal.observe(card));
updateCartBadge();
createCartDrawer();
