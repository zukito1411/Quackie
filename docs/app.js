import { MENU, productImage } from "./menu.js?v=__QUACKIE_BUILD__";

const products = new Map(MENU.map((product) => [product.id, product]));
const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});
const dateLabel = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
});
const cartKey = "quackie.cart.v1";
const ordersKey = "quackie.orders.v1";
const productGrid = document.querySelector("#product-grid");
const productTemplate = document.querySelector("#product-template");
const bagLineTemplate = document.querySelector("#bag-line-template");
const search = document.querySelector("#menu-search");
const categoryButtons = [...document.querySelectorAll("[data-category]")];
const bagItems = document.querySelector("#bag-items");
const orderForm = document.querySelector("#order-form");
const orderNote = document.querySelector("#order-note");
const orderNotice = document.querySelector("#order-notice");
const installButton = document.querySelector("#install-button");
const dialogs = {
  bag: document.querySelector("#bag"),
  orders: document.querySelector("#orders"),
  install: document.querySelector("#install"),
};

let category = "all";
let cart = loadCart();
let orders = loadOrders();
let installPrompt;

function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function loadCart() {
  const saved = readStored(cartKey);
  if (!saved || typeof saved !== "object") return new Map();

  return new Map(Object.entries(saved).filter(([id, quantity]) =>
    products.has(id) && Number.isSafeInteger(quantity) && quantity > 0
  ));
}

function loadOrders() {
  const saved = readStored(ordersKey);
  if (!Array.isArray(saved)) return [];

  return saved.filter((order) =>
    typeof order?.code === "string" &&
    typeof order.note === "string" &&
    (order.method === "pickup" || order.method === "dine-in") &&
    typeof order.createdAt === "string" &&
    Number.isFinite(Date.parse(order.createdAt)) &&
    Array.isArray(order.items) &&
    order.items.length > 0 &&
    order.items.every((item) =>
      typeof item?.name === "string" &&
      Number.isSafeInteger(item.price) && item.price > 0 &&
      Number.isSafeInteger(item.quantity) && item.quantity > 0
    )
  );
}

function announce(message) {
  document.querySelector("#app-status").textContent = message;
}

function itemLabel(count) {
  return `${count} ${count === 1 ? "item" : "items"}`;
}

function lineTotal(items) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

function make(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function selectCategory(nextCategory) {
  category = nextCategory;
  for (const button of categoryButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
  }
  renderMenu();
}

function renderMenu() {
  const phrase = search.value.trim().toLowerCase();
  const matches = MENU.filter((product) => {
    const inCategory = category === "all" || product.category === category;
    const throughSearch = `${product.name} ${product.description}`.toLowerCase().includes(phrase);
    return inCategory && throughSearch;
  });

  const cards = matches.map((product) => {
    const card = productTemplate.content.cloneNode(true);
    const add = card.querySelector(".add-button");
    const img = card.querySelector("img");
    img.src = productImage(product.id);
    card.querySelector(".product-name").textContent = product.name;
    card.querySelector(".product-description").textContent = product.description;
    card.querySelector(".product-price").textContent = peso.format(product.price);
    add.dataset.add = product.id;
    return card;
  });

  productGrid.replaceChildren(...cards);
  document.querySelector("#empty-menu").hidden = matches.length > 0;
  updateAddButtons();
}

function updateAddButtons() {
  for (const button of productGrid.querySelectorAll("[data-add]")) {
    const product = products.get(button.dataset.add);
    const quantity = cart.get(product.id) ?? 0;
    button.dataset.inBag = String(quantity > 0);
    button.firstElementChild.textContent = quantity || "+";
    button.setAttribute("aria-label", quantity
      ? `Add another ${product.name}. ${itemLabel(quantity)} in bag.`
      : `Add ${product.name} for ${peso.format(product.price)}`);
  }
}

function cartLines() {
  return [...cart].map(([id, quantity]) => ({ ...products.get(id), quantity }));
}

function renderBag() {
  const lines = cartLines();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = peso.format(lineTotal(lines));

  const rows = lines.map((line) => {
    const row = bagLineTemplate.content.cloneNode(true);
    const choice = row.querySelector(".bag-line");
    choice.dataset.product = line.id;
    row.querySelector("img").src = productImage(line.id);
    row.querySelector(".bag-line-name").textContent = line.name;
    row.querySelector(".bag-line-price").textContent = peso.format(line.price * line.quantity);
    row.querySelector(".quantity-count").textContent = line.quantity;
    row.querySelector('[data-change="-1"]').setAttribute("aria-label", `Remove one ${line.name}`);
    row.querySelector('[data-change="1"]').setAttribute("aria-label", `Add one ${line.name}`);
    return row;
  });

  bagItems.replaceChildren(...rows);
  document.querySelector("#header-count").textContent = count;
  document.querySelector("#header-count").setAttribute("aria-label", itemLabel(count));
  document.querySelector("#bag-bar-count").textContent = itemLabel(count);
  document.querySelector("#bag-bar-total").textContent = total;
  document.querySelector("#bag-total").textContent = total;
  document.querySelector("#empty-bag").hidden = count > 0;
  document.querySelector("#bag-bar").hidden = count === 0;
  document.querySelector("#bag-summary").hidden = count === 0;
  orderForm.hidden = count === 0;
  updateAddButtons();
}

function changeQuantity(id, delta) {
  const product = products.get(id);
  if (!product) return;

  const next = (cart.get(id) ?? 0) + delta;
  if (!Number.isSafeInteger(next)) return;
  if (next > 0) cart.set(id, next);
  else cart.delete(id);

  writeStored(cartKey, Object.fromEntries(cart));
  renderBag();
  announce(next ? `${product.name} quantity ${next}.` : `${product.name} removed from your bag.`);
}

function openDialog(name) {
  const target = dialogs[name];
  if (target.open) return;
  document.querySelector("dialog[open]")?.close();
  if (name === "orders") renderOrders();
  target.showModal();
}

function orderMethod(method) {
  return method === "dine-in" ? "Dine-in" : "Pickup";
}

function showOrderNotice(text) {
  orderNotice.textContent = text;
  orderNotice.hidden = !text;
}

function createOrder() {
  const fields = new FormData(orderForm);
  const now = new Date();
  const code = `Q-${now.getTime().toString(36).slice(-5).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  const items = cartLines().map(({ name, price, quantity }) => ({ name, price, quantity }));
  return {
    code,
    createdAt: now.toISOString(),
    method: fields.get("method") === "dine-in" ? "dine-in" : "pickup",
    note: orderNote.value.trim(),
    items,
  };
}

function renderOrders() {
  const list = document.querySelector("#order-list");
  if (!orders.length) {
    list.replaceChildren(make("p", "You have no saved orders yet.", "empty-state"));
    return;
  }

  const cards = orders.map((order) => {
    const card = make("article", undefined, "saved-order");
    card.append(
      make("h3", order.code),
      make("p", `${orderMethod(order.method)} · ${dateLabel.format(new Date(order.createdAt))}`, "fine-print"),
    );

    const lines = make("ul");
    for (const item of order.items) {
      const line = make("li");
      line.append(make("span", `${item.quantity} × ${item.name}`), make("span", peso.format(item.quantity * item.price)));
      lines.append(line);
    }
    card.append(lines);
    if (order.note) card.append(make("p", `Order note — ${order.note}`, "fine-print"));

    const footer = make("div", undefined, "saved-order-footer");
    footer.append(make("strong", peso.format(lineTotal(order.items))));
    const options = navigator.share ? ["Copy", "Share"] : ["Copy"];
    for (const option of options) {
      const button = make("button", `${option} order`, "button button-outline");
      button.type = "button";
      button.dataset.orderAction = option.toLowerCase();
      button.dataset.orderCode = order.code;
      footer.append(button);
    }
    card.append(footer);
    return card;
  });
  list.replaceChildren(...cards);
}

function orderText(order) {
  return [
    `Quackie order ${order.code}`,
    orderMethod(order.method),
    ...order.items.map((item) => `${item.quantity} × ${item.name} — ${peso.format(item.quantity * item.price)}`),
    `Total ${peso.format(lineTotal(order.items))}`,
    order.note ? `Order note — ${order.note}` : "",
  ].filter(Boolean).join("\n");
}

async function copyOrder(order) {
  const text = orderText(order);
  try {
    await navigator.clipboard.writeText(text);
    showOrderNotice("Order details copied.");
  } catch {
    const field = make("textarea");
    field.readOnly = true;
    field.value = text;
    field.rows = order.items.length + 4;
    field.setAttribute("aria-label", "Order details to copy");
    orderNotice.replaceChildren(make("p", "Select and copy the order details below."), field);
    orderNotice.hidden = false;
    field.focus();
    field.select();
  }
}

async function shareOrder(order) {
  try {
    await navigator.share({ title: `Quackie order ${order.code}`, text: orderText(order) });
  } catch (error) {
    if (error.name !== "AbortError") await copyOrder(order);
  }
}

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (cart.size === 0) return;

  const order = createOrder();
  orders = [order, ...orders];
  const saved = writeStored(ordersKey, orders);
  cart.clear();
  writeStored(cartKey, {});
  orderForm.reset();
  renderBag();
  showOrderNotice(saved ? `Draft order ${order.code} saved.` : `Order ${order.code} can be copied before closing this tab.`);
  openDialog("orders");
});

document.addEventListener("click", (event) => {
  const control = event.target.closest("button, a");
  if (!control) return;

  if (control.hasAttribute("data-close")) {
    control.closest("dialog")?.close();
  } else if (control.dataset.open) {
    if (control.dataset.open === "orders") showOrderNotice("");
    openDialog(control.dataset.open);
  } else if (control.dataset.category) {
    selectCategory(control.dataset.category);
  } else if (control.dataset.add) {
    changeQuantity(control.dataset.add, 1);
  } else if (control.dataset.change) {
    const delta = Number(control.dataset.change);
    const id = control.closest("[data-product]").dataset.product;
    changeQuantity(id, delta);
    const row = [...bagItems.children].find((item) => item.dataset.product === id);
    (row?.querySelector(`[data-change="${delta}"]`) ?? dialogs.bag.querySelector("[data-close]")).focus();
  } else if (control.dataset.orderAction) {
    const order = orders.find((item) => item.code === control.dataset.orderCode);
    if (!order) return;
    if (control.dataset.orderAction === "share") void shareOrder(order);
    else void copyOrder(order);
  }
});

search.addEventListener("input", renderMenu);
document.querySelector("#reset-filters").addEventListener("click", () => {
  search.value = "";
  selectCategory("all");
  search.focus();
});

for (const dialog of Object.values(dialogs)) {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
});

window.addEventListener("appinstalled", () => {
  installPrompt = undefined;
  installButton.hidden = true;
  announce("Quackie was installed.");
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) {
    openDialog("install");
    return;
  }
  const prompt = installPrompt;
  installPrompt = undefined;
  try {
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") installButton.hidden = true;
  } catch {
    openDialog("install");
  }
});

function showConnectionStatus() {
  document.querySelector("#offline-notice").hidden = navigator.onLine;
}

window.addEventListener("online", showConnectionStatus);
window.addEventListener("offline", showConnectionStatus);
window.addEventListener("storage", (event) => {
  if (event.key === cartKey || event.key === null) {
    cart = loadCart();
    renderBag();
  }
  if (event.key === ordersKey || event.key === null) {
    orders = loadOrders();
    if (dialogs.orders.open) renderOrders();
  }
});

document.querySelector("#hero-price").textContent = peso.format(products.get("duckie-burger").price);
renderMenu();
renderBag();
showConnectionStatus();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.warn("Quackie offline data is unavailable.", error);
  });
}
