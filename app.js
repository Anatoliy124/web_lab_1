(() => {
  const products = [
    {
      id: "exam-support",
      title: "Экзамен под ключ",
      description: "Договоримся с преподавателем и сопроводим до зачёта.",
      price: 15990,
    },
    {
      id: "credit-closure",
      title: "Закрытие задолженности",
      description: "Соберём документы, подготовим отчёт и подтвердим результат.",
      price: 8990,
    },
    {
      id: "diploma-full",
      title: "Дипломная работа",
      description: "От выбора темы до защиты с куратором и презентацией.",
      price: 57990,
    },
    {
      id: "course-paper",
      title: "Курсовая/реферат",
      description: "Структура, оформление по ГОСТ и оперативные правки.",
      price: 12990,
    },
    {
      id: "practice-package",
      title: "Производственная практика",
      description: "Организуем базу, дневник и итоговый отчёт до зачёта.",
      price: 10990,
    },
    {
      id: "magister-thesis",
      title: "Магистерская диссертация",
      description: "Команда экспертов ведёт проект и готовит к защите.",
      price: 69990,
    },
  ];

  const STORAGE_KEY = "close-subject-cart";

  const productListNode = document.querySelector("[data-product-list]");
  const cartListNode = document.querySelector("[data-cart-list]");
  const cartCountNode = document.querySelector("[data-cart-count]");
  const cartTotalNode = document.querySelector("[data-cart-total]");
  const clearCartBtn = document.querySelector("[data-clear-cart]");
  const modalToggleNodes = document.querySelectorAll("[data-open-modal]");
  const orderModal = document.querySelector("[data-order-modal]");
  const orderForm = document.querySelector("[data-order-form]");
  const closeModalBtn = document.querySelector("[data-close-modal]");
  const orderSuccessNode = document.querySelector("[data-order-success]");

  const formatCurrency = (value) =>
    new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(value);

  const loadCart = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => products.some((product) => product.id === item.id))
        .map((item) => ({
          ...item,
          quantity: Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 1,
        }));
    } catch {
      return [];
    }
  };

  const saveCart = (items) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  };

  let cart = loadCart();

  const renderProducts = () => {
    if (!productListNode) return;
    productListNode.innerHTML = "";
    const fragment = document.createDocumentFragment();

    products.forEach((product) => {
      const article = document.createElement("article");
      article.className = "product-card";
      article.innerHTML = `
        <h3 class="product-card__title">${product.title}</h3>
        <p class="product-card__description">${product.description}</p>
        <div class="product-card__footer">
          <span class="product-card__price">${formatCurrency(product.price)}</span>
          <button class="btn btn--primary" type="button" data-product-id="${product.id}">
            Добавить
          </button>
        </div>
      `;
      fragment.appendChild(article);
    });

    productListNode.appendChild(fragment);
  };

  const calculateTotals = () =>
    cart.reduce(
      (acc, item) => {
        acc.count += item.quantity;
        acc.total += item.quantity * item.price;
        return acc;
      },
      { count: 0, total: 0 }
    );

  const renderCart = () => {
    if (!cartListNode) return;
    cartListNode.innerHTML = "";

    if (cart.length === 0) {
      const emptyItem = document.createElement("li");
      emptyItem.className = "cart-item cart-item--empty";
      emptyItem.innerHTML = `
        <div class="cart-item__info">
          <h3>Корзина пуста</h3>
          <p>Выберите услуги в каталоге, чтобы продолжить оформление.</p>
        </div>
      `;
      cartListNode.appendChild(emptyItem);
    } else {
      const fragment = document.createDocumentFragment();

      cart.forEach((item) => {
        const listItem = document.createElement("li");
        listItem.className = "cart-item";
        listItem.dataset.cartItem = item.id;
        listItem.innerHTML = `
          <div class="cart-item__info">
            <h3>${item.title}</h3>
            <p>${formatCurrency(item.price)}</p>
          </div>
          <div class="cart-item__controls">
            <button class="qty-btn" type="button" data-decrease aria-label="Уменьшить количество ${item.title}">−</button>
            <input class="qty-input" type="number" min="1" value="${item.quantity}" aria-label="Количество ${item.title}">
            <button class="qty-btn" type="button" data-increase aria-label="Увеличить количество ${item.title}">+</button>
          </div>
          <div class="cart-item__price">${formatCurrency(item.quantity * item.price)}</div>
          <button class="remove-btn" type="button" data-remove>Удалить</button>
        `;
        fragment.appendChild(listItem);
      });

      cartListNode.appendChild(fragment);
    }

    const { count, total } = calculateTotals();
    if (cartCountNode) {
      cartCountNode.textContent = String(count);
    }
    if (cartTotalNode) {
      cartTotalNode.textContent = formatCurrency(total);
    }
  };

  const addToCart = (productId) => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    saveCart(cart);
    renderCart();
  };

  const removeFromCart = (productId) => {
    cart = cart.filter((item) => item.id !== productId);
    saveCart(cart);
    renderCart();
  };

  const updateQuantity = (productId, value) => {
    const cartItem = cart.find((item) => item.id === productId);
    if (!cartItem) return;

    const nextValue = Number.parseInt(value, 10);
    cartItem.quantity = Number.isNaN(nextValue) || nextValue < 1 ? 1 : nextValue;
    saveCart(cart);
    renderCart();
  };

  const clearCart = () => {
    if (cart.length === 0) return;
    cart = [];
    saveCart(cart);
    renderCart();
  };

  const openModal = () => {
    if (!orderModal) return;
    if (orderSuccessNode) {
      orderSuccessNode.hidden = true;
    }
    orderForm?.reset();
    if (typeof orderModal.showModal === "function") {
      orderModal.showModal();
    } else {
      orderModal.setAttribute("open", "");
    }
  };

  const closeModal = () => {
    if (!orderModal) return;
    if (typeof orderModal.close === "function") {
      orderModal.close();
    } else {
      orderModal.removeAttribute("open");
    }
  };

  const handleProductListClick = (event) => {
    const button = event.target.closest("button[data-product-id]");
    if (!button) return;
    addToCart(button.dataset.productId);
  };

  const handleCartClick = (event) => {
    const cartItem = event.target.closest("[data-cart-item]");
    if (!cartItem) return;

    const productId = cartItem.dataset.cartItem;

    if (event.target.matches("[data-remove]")) {
      removeFromCart(productId);
      return;
    }

    if (event.target.matches("[data-increase]")) {
      const item = cart.find((entry) => entry.id === productId);
      if (!item) return;
      item.quantity += 1;
      saveCart(cart);
      renderCart();
      return;
    }

    if (event.target.matches("[data-decrease]")) {
      const item = cart.find((entry) => entry.id === productId);
      if (!item) return;
      item.quantity = Math.max(1, item.quantity - 1);
      saveCart(cart);
      renderCart();
    }
  };

  const handleCartInput = (event) => {
    if (!event.target.matches(".qty-input")) return;
    const cartItem = event.target.closest("[data-cart-item]");
    if (!cartItem) return;
    updateQuantity(cartItem.dataset.cartItem, event.target.value);
  };

  const handleOrderSubmit = (event) => {
    event.preventDefault();
    if (!(event.target instanceof HTMLFormElement)) return;

    const requiredFields = ["firstName", "lastName", "address", "phone"];
    const isValid = requiredFields.every((name) => {
      const field = event.target.elements.namedItem(name);
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
        return false;
      }
      const trimmed = field.value.trim();
      if (!trimmed) {
        field.focus();
        field.setAttribute("aria-invalid", "true");
        return false;
      }
      field.removeAttribute("aria-invalid");
      return true;
    });

    if (!isValid) {
      return;
    }

    if (orderSuccessNode) {
      orderSuccessNode.hidden = false;
    }
    event.target.reset();
    clearCart();

    window.setTimeout(() => {
      closeModal();
    }, 1800);
  };

  const handleOrderInput = (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      target.removeAttribute("aria-invalid");
      if (orderSuccessNode) {
        orderSuccessNode.hidden = true;
      }
    }
  };

  const attachEventListeners = () => {
    productListNode?.addEventListener("click", handleProductListClick);
    cartListNode?.addEventListener("click", handleCartClick);
    cartListNode?.addEventListener("input", handleCartInput);

    clearCartBtn?.addEventListener("click", clearCart);

    orderForm?.addEventListener("submit", handleOrderSubmit);
    orderForm?.addEventListener("input", handleOrderInput);

    modalToggleNodes.forEach((node) => node.addEventListener("click", openModal));
    closeModalBtn?.addEventListener("click", closeModal);

    orderModal?.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeModal();
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && orderModal?.open) {
        closeModal();
      }
    });
  };

  const init = () => {
    renderProducts();
    renderCart();
    attachEventListeners();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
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

