const products = [
  {
    id: "exam",
    title: "Экзамен под ключ",
    description: "Подготовка, сопровождение и отчёт.",
    price: 15000,
  },
  {
    id: "credit",
    title: "Закрытие зачёта",
    description: "Быстро поможем закрыть долги.",
    price: 8000,
  },
  {
    id: "diploma",
    title: "Дипломная работа",
    description: "Полное ведение до защиты.",
    price: 55000,
  },
];

const productList = document.querySelector("[data-products]");
const cartList = document.querySelector("[data-cart]");
const totalNode = document.querySelector("[data-total]");
const orderForm = document.querySelector("[data-order-form]");
const successMessage = document.querySelector("[data-success]");

const cart = [];

const formatPrice = (value) =>
  new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(value);

const renderProducts = () => {
  if (!productList) return;
  productList.innerHTML = products
    .map(
      (product) => `
        <article class="product">
          <h3>${product.title}</h3>
          <p>${product.description}</p>
          <div class="product__footer">
            <span>${formatPrice(product.price)}</span>
            <button class="product__button" type="button" data-add="${product.id}">Добавить</button>
          </div>
        </article>
      `
    )
    .join("");
};

const renderCart = () => {
  if (!cartList) return;
  if (cart.length === 0) {
    cartList.innerHTML = `<li class="cart__item">Корзина пуста</li>`;
    totalNode.textContent = formatPrice(0);
    return;
  }

  cartList.innerHTML = cart
    .map(
      (item) => `
        <li class="cart__item" data-item="${item.id}">
          <span>${item.title} × ${item.quantity}</span>
          <span>${formatPrice(item.price * item.quantity)}</span>
          <button type="button" data-remove>Убрать</button>
        </li>
      `
    )
    .join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  totalNode.textContent = formatPrice(total);
};

const addToCart = (id) => {
  const product = products.find((item) => item.id === id);
  if (!product) return;

  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  renderCart();
};

const removeFromCart = (id) => {
  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) return;
  cart.splice(index, 1);
  renderCart();
};

const handleProductClick = (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  addToCart(button.dataset.add);
};

const handleCartClick = (event) => {
  const item = event.target.closest("[data-item]");
  if (!item || !event.target.matches("[data-remove]")) return;
  removeFromCart(item.dataset.item);
};

const handleOrderSubmit = (event) => {
  event.preventDefault();
  if (!successMessage) return;
  successMessage.hidden = false;
  orderForm.reset();
};

const init = () => {
  renderProducts();
  renderCart();
  productList?.addEventListener("click", handleProductClick);
  cartList?.addEventListener("click", handleCartClick);
  orderForm?.addEventListener("submit", handleOrderSubmit);
};

document.addEventListener("DOMContentLoaded", init);

