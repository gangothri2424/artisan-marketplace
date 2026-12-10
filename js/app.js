/* ==========================================================================
   Karigar & Co. — Marketplace Interactive Logic & DOM Manipulation
   ========================================================================== */

(() => {
  "use strict";

  const state = {
    artisans: INITIAL_ARTISANS.map((a) => ({ ...a })),
    products: INITIAL_PRODUCTS.map((p) => ({ ...p })),
    orders: INITIAL_ORDERS.map((o) => ({ ...o, items: [...o.items] })),
    cart: [],
    filters: {
      category: "All",
      artisanId: "All",
      priceTier: "all",
      maxPrice: 6000
    }
  };

  // ---------- Utility & Formatting Helpers ----------
  const formatCurrency = (amount) =>
    "₹" + Number(amount).toLocaleString("en-IN");

  const getArtisanById = (id) =>
    state.artisans.find((artisan) => artisan.id === id) || null;

  const getProductById = (id) =>
    state.products.find((product) => product.id === id) || null;

  const getInitials = (name) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

  function showToast(message) {
    const toast = document.getElementById("toastBanner");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }

  // ---------- JavaScript Form Validation Helpers ----------
  const VALIDATION_RULES = {
    artisanId: {
      pattern: /^ART-\d{3,4}$/i,
      message: "Enter a valid Artisan ID like ART-106 (ART- followed by 3–4 digits)."
    },
    name: {
      pattern: /^[A-Za-z][A-Za-z\s.'-]{2,49}$/,
      message: "Name must be 3–50 characters using letters, spaces, or . ' - only."
    },
    email: {
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
      message: "Enter a valid email address (e.g. name@example.com)."
    },
    mobile: {
      pattern: /^\d{10}$/,
      message: "Enter a valid 10-digit mobile number (digits only)."
    }
  };

  function setFieldValidity(inputEl, errorEl, errorMessage) {
    if (errorMessage) {
      inputEl.classList.add("input-invalid");
      inputEl.classList.remove("input-valid");
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = errorMessage;
      return false;
    }
    inputEl.classList.remove("input-invalid");
    inputEl.classList.add("input-valid");
    inputEl.setAttribute("aria-invalid", "false");
    errorEl.textContent = "";
    return true;
  }

  function validateByRule(inputEl, errorEl, ruleKey, requiredLabel) {
    const val = inputEl.value.trim();
    if (!val) {
      return setFieldValidity(inputEl, errorEl, `${requiredLabel} is required.`);
    }
    const rule = VALIDATION_RULES[ruleKey];
    if (rule && !rule.pattern.test(val)) {
      return setFieldValidity(inputEl, errorEl, rule.message);
    }
    return setFieldValidity(inputEl, errorEl, "");
  }

  function validateRequiredText(inputEl, errorEl, label, minLen = 3) {
    const val = inputEl.value.trim();
    if (val.length < minLen) {
      return setFieldValidity(
        inputEl,
        errorEl,
        `${label} must be at least ${minLen} characters.`
      );
    }
    return setFieldValidity(inputEl, errorEl, "");
  }

  function setFormFeedback(el, type, message) {
    el.className = `form-feedback show ${type}`;
    el.textContent = message;
  }

  // ---------- Stats & Dropdown Synchronization ----------
  function updateHeroStats() {
    document.getElementById("statArtisans").textContent = state.artisans.length;
    document.getElementById("statProducts").textContent = state.products.length;
    document.getElementById("statDelivery").textContent = formatCurrency(DELIVERY_CHARGE);
  }

  function populateSelectOptions(selectEl, options, defaultOptionLabel) {
    const previousValue = selectEl.value;
    selectEl.innerHTML = "";
    if (defaultOptionLabel !== null) {
      const defaultOpt = document.createElement("option");
      defaultOpt.value = defaultOptionLabel.value;
      defaultOpt.textContent = defaultOptionLabel.label;
      selectEl.appendChild(defaultOpt);
    }
    options.forEach((opt) => {
      const optionEl = document.createElement("option");
      optionEl.value = opt.value;
      optionEl.textContent = opt.label;
      selectEl.appendChild(optionEl);
    });
    if (
      previousValue &&
      Array.from(selectEl.options).some((o) => o.value === previousValue)
    ) {
      selectEl.value = previousValue;
    }
  }

  function populateAllDropdowns() {
    const categoryOptions = CATEGORIES.map((c) => ({ value: c.id, label: c.name }));
    const artisanOptions = state.artisans.map((a) => ({
      value: a.id,
      label: `${a.name} (${a.id} • ${a.category})`
    }));

    populateSelectOptions(
      document.getElementById("artisanCategorySelect"),
      categoryOptions,
      { value: "", label: "-- Select Craft Category --" }
    );
    populateSelectOptions(
      document.getElementById("filterCategorySelect"),
      categoryOptions,
      { value: "All", label: "All Categories" }
    );
    populateSelectOptions(
      document.getElementById("filterArtisanSelect"),
      artisanOptions,
      { value: "All", label: "All Artisans" }
    );
    populateSelectOptions(
      document.getElementById("orderCategorySelect"),
      categoryOptions,
      { value: "All", label: "All Categories" }
    );
    populateSelectOptions(
      document.getElementById("orderArtisanSelect"),
      artisanOptions,
      { value: "All", label: "All Artisans" }
    );

    syncOrderProductDropdown();
  }

  function syncOrderProductDropdown() {
    const cat = document.getElementById("orderCategorySelect").value;
    const art = document.getElementById("orderArtisanSelect").value;
    const matching = state.products.filter((p) => {
      const matchCat = cat === "All" || p.category === cat;
      const matchArt = art === "All" || p.artisanId === art;
      return matchCat && matchArt;
    });
    const productOptions = matching.map((p) => ({
      value: p.id,
      label: `${p.name} — ${formatCurrency(p.price)} (${p.stock} left)`
    }));
    populateSelectOptions(
      document.getElementById("orderProductSelect"),
      productOptions,
      { value: "", label: "-- Optional: Pick Product to Add --" }
    );
  }

  // ---------- Render Categories (Flexbox) ----------
  function renderCategories() {
    const container = document.getElementById("categoriesContainer");
    container.innerHTML = "";

    CATEGORIES.forEach((cat) => {
      const count = state.products.filter((p) => p.category === cat.id).length;
      const card = document.createElement("div");
      card.className =
        "category-card" + (state.filters.category === cat.id ? " active" : "");
      card.setAttribute("role", "listitem");
      card.setAttribute("tabindex", "0");

      card.innerHTML = `
        <div class="category-icon">${getCraftSvg(cat.id, 30)}</div>
        <h3>${cat.name}</h3>
        <p>${cat.description}</p>
        <div class="category-meta">${count} handmade item${count === 1 ? "" : "s"}</div>
      `;

      const selectCategory = () => {
        state.filters.category = cat.id;
        document.getElementById("filterCategorySelect").value = cat.id;
        renderCategories();
        renderProductsSection();
        document.getElementById("products").scrollIntoView({ behavior: "smooth" });
      };

      card.addEventListener("click", selectCategory);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectCategory();
        }
      });

      container.appendChild(card);
    });
  }

  // ---------- Render Artisans (Flexbox + Click Event for Details) ----------
  function renderArtisans() {
    const container = document.getElementById("artisansContainer");
    container.innerHTML = "";

    state.artisans.forEach((artisan) => {
      const card = document.createElement("article");
      card.className = "artisan-card";
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", `View details for ${artisan.name}`);

      const productCount = state.products.filter(
        (p) => p.artisanId === artisan.id
      ).length;

      card.innerHTML = `
        <div class="artisan-card-top">
          <div class="artisan-avatar">${getInitials(artisan.name)}</div>
          <div>
            <span class="artisan-id-badge">${artisan.id}</span>
            <h3>${artisan.name}</h3>
            <div class="artisan-craft-line">${artisan.category} • ${artisan.location}</div>
          </div>
        </div>
        <p class="artisan-bio">${artisan.bio}</p>
        <div class="artisan-card-footer">
          <span>${productCount} listed work${productCount === 1 ? "" : "s"}</span>
          <strong style="color: var(--accent-terracotta-dark);">View Studio Details →</strong>
        </div>
      `;

      card.addEventListener("click", () => openArtisanModal(artisan.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openArtisanModal(artisan.id);
        }
      });

      container.appendChild(card);
    });
  }

  // ---------- Artisan Details Modal ----------
  function openArtisanModal(artisanId) {
    const artisan = getArtisanById(artisanId);
    if (!artisan) return;

    document.getElementById("modalArtisanId").textContent = `${artisan.id} • ${artisan.category}`;
    document.getElementById("modalArtisanName").textContent = artisan.name;
    document.getElementById("modalArtisanMeta").textContent = `Studio Location: ${artisan.location}`;
    document.getElementById("modalArtisanBio").textContent = artisan.bio;
    document.getElementById("modalArtisanContact").textContent = `${artisan.email} | +91 ${artisan.mobile}`;

    const listEl = document.getElementById("modalArtisanProducts");
    listEl.innerHTML = "";
    const works = state.products.filter((p) => p.artisanId === artisan.id);

    if (works.length === 0) {
      const empty = document.createElement("p");
      empty.style.color = "var(--ink-secondary)";
      empty.textContent = "No handmade products listed yet for this newly registered studio.";
      listEl.appendChild(empty);
    } else {
      works.forEach((p) => {
        const row = document.createElement("div");
        row.className = "modal-product-row";

        const info = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = `${p.name} (${p.id})`;
        const meta = document.createElement("div");
        meta.style.fontSize = "0.82rem";
        meta.style.color = "var(--ink-secondary)";
        meta.textContent = `${p.material} • ${formatCurrency(p.price)} • Stock: ${p.stock}`;
        info.appendChild(title);
        info.appendChild(meta);

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "btn btn-primary btn-sm";
        addBtn.textContent = p.stock > 0 ? "Add to Cart" : "Out of Stock";
        addBtn.disabled = p.stock <= 0;
        addBtn.addEventListener("click", () => addToCart(p.id, 1));

        row.appendChild(info);
        row.appendChild(addBtn);
        listEl.appendChild(row);
      });
    }

    document.getElementById("artisanModal").classList.add("open");
  }

  function closeArtisanModal() {
    document.getElementById("artisanModal").classList.remove("open");
  }

  // ---------- Product Filtering & Rendering (Flexbox Cards + HTML Table) ----------
  function getFilteredProducts() {
    return state.products.filter((product) => {
      if (state.filters.category !== "All" && product.category !== state.filters.category) {
        return false;
      }
      if (state.filters.artisanId !== "All" && product.artisanId !== state.filters.artisanId) {
        return false;
      }
      if (product.price > state.filters.maxPrice) {
        return false;
      }
      if (state.filters.priceTier === "under1500" && product.price >= 1500) {
        return false;
      }
      if (
        state.filters.priceTier === "1500to3000" &&
        (product.price < 1500 || product.price > 3000)
      ) {
        return false;
      }
      if (state.filters.priceTier === "above3000" && product.price <= 3000) {
        return false;
      }
      return true;
    });
  }

  function renderProductsSection() {
    const filtered = getFilteredProducts();
    document.getElementById("productResultCount").textContent =
      `Showing ${filtered.length} of ${state.products.length} products`;

    renderProductCards(filtered);
    renderProductTable(filtered);
  }

  function renderProductCards(products) {
    const container = document.getElementById("productsContainer");
    container.innerHTML = "";

    if (products.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent =
        "No handmade products match your selected category or price range. Try adjusting the filters.";
      container.appendChild(empty);
      return;
    }

    products.forEach((product) => {
      const artisan = getArtisanById(product.artisanId);
      const artisanName = artisan ? artisan.name : product.artisanId;

      const card = document.createElement("article");
      card.className = "product-card";

      const visual = document.createElement("div");
      visual.className = "product-visual";
      visual.innerHTML = `
        <span class="product-category-pill">${product.category}</span>
        <span class="product-id-tag">${product.id}</span>
        ${getCraftSvg(product.category, 84)}
        <div class="product-hover-banner">${product.note}</div>
      `;

      const body = document.createElement("div");
      body.className = "product-body";

      const title = document.createElement("h3");
      title.textContent = product.name;

      const artisanBtn = document.createElement("button");
      artisanBtn.type = "button";
      artisanBtn.className = "product-artisan-link";
      artisanBtn.textContent = `By ${artisanName} (${product.artisanId})`;
      artisanBtn.addEventListener("click", () => openArtisanModal(product.artisanId));

      const specs = document.createElement("div");
      specs.className = "product-specs";
      specs.textContent = `Material: ${product.material}`;

      const stockLine = document.createElement("div");
      const stockBadge = document.createElement("span");
      stockBadge.className =
        "stock-badge " + (product.stock > 0 ? "stock-in" : "stock-out");
      stockBadge.textContent =
        product.stock > 0 ? `In Stock: ${product.stock}` : "Out of Stock";
      stockLine.appendChild(stockBadge);

      const footer = document.createElement("div");
      footer.className = "product-footer";

      const priceEl = document.createElement("span");
      priceEl.className = "product-price";
      priceEl.textContent = formatCurrency(product.price);

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-primary btn-sm";
      addBtn.textContent = product.stock > 0 ? "Add to Cart" : "Sold Out";
      addBtn.disabled = product.stock <= 0;
      addBtn.addEventListener("click", () => addToCart(product.id, 1));

      footer.appendChild(priceEl);
      footer.appendChild(addBtn);

      body.appendChild(title);
      body.appendChild(artisanBtn);
      body.appendChild(specs);
      body.appendChild(stockLine);
      body.appendChild(footer);

      card.appendChild(visual);
      card.appendChild(body);

      // Explicit JS mouseover & mouseout effects on product cards
      card.addEventListener("mouseover", () => {
        card.classList.add("is-hovered");
      });
      card.addEventListener("mouseout", () => {
        card.classList.remove("is-hovered");
      });

      container.appendChild(card);
    });
  }

  function renderProductTable(products) {
    const tbody = document.getElementById("productTableBody");
    tbody.innerHTML = "";

    if (products.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 8;
      td.style.textAlign = "center";
      td.style.color = "var(--ink-secondary)";
      td.textContent = "No matching product rows.";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    products.forEach((product) => {
      const artisan = getArtisanById(product.artisanId);
      const tr = document.createElement("tr");

      const cells = [
        product.id,
        product.name,
        product.category
      ];
      cells.forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });

      // Clickable Artisan cell
      const artisanTd = document.createElement("td");
      const artLink = document.createElement("button");
      artLink.type = "button";
      artLink.className = "product-artisan-link";
      artLink.textContent = artisan ? artisan.name : product.artisanId;
      artLink.addEventListener("click", () => openArtisanModal(product.artisanId));
      artisanTd.appendChild(artLink);
      tr.appendChild(artisanTd);

      const matTd = document.createElement("td");
      matTd.textContent = product.material;
      tr.appendChild(matTd);

      const priceTd = document.createElement("td");
      priceTd.style.fontWeight = "700";
      priceTd.textContent = formatCurrency(product.price);
      tr.appendChild(priceTd);

      const stockTd = document.createElement("td");
      stockTd.textContent = product.stock > 0 ? `${product.stock} units` : "Out";
      tr.appendChild(stockTd);

      const actionTd = document.createElement("td");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-forest btn-sm";
      btn.textContent = "Add";
      btn.disabled = product.stock <= 0;
      btn.addEventListener("click", () => addToCart(product.id, 1));
      actionTd.appendChild(btn);
      tr.appendChild(actionTd);

      tbody.appendChild(tr);
    });
  }

  // ---------- Cart Management & Dynamic Totals ----------
  function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product || product.stock <= 0) {
      showToast("This item is currently out of stock.");
      return;
    }

    const existing = state.cart.find((item) => item.productId === productId);
    const currentQty = existing ? existing.quantity : 0;
    if (currentQty + quantity > product.stock) {
      showToast(`Only ${product.stock} unit(s) available for ${product.name}.`);
      return;
    }

    if (existing) {
      existing.quantity += quantity;
    } else {
      state.cart.push({ productId, quantity });
    }

    renderCartAndSummary();
    showToast(`Added "${product.name}" to cart.`);
  }

  function updateCartQuantity(productId, delta) {
    const item = state.cart.find((c) => c.productId === productId);
    const product = getProductById(productId);
    if (!item || !product) return;

    const nextQty = item.quantity + delta;
    if (nextQty <= 0) {
      removeFromCart(productId);
      return;
    }
    if (nextQty > product.stock) {
      showToast(`Maximum available stock (${product.stock}) reached.`);
      return;
    }
    item.quantity = nextQty;
    renderCartAndSummary();
  }

  function removeFromCart(productId) {
    const product = getProductById(productId);
    state.cart = state.cart.filter((item) => item.productId !== productId);
    renderCartAndSummary();
    if (product) {
      showToast(`Removed "${product.name}" from cart.`);
    }
  }

  function clearCart() {
    state.cart = [];
    renderCartAndSummary();
    showToast("Cart cleared.");
  }

  function computeCartTotals() {
    let totalItems = 0;
    let subtotal = 0;

    state.cart.forEach((item) => {
      const product = getProductById(item.productId);
      if (product) {
        totalItems += item.quantity;
        subtotal += product.price * item.quantity;
      }
    });

    const delivery = totalItems > 0 ? DELIVERY_CHARGE : 0;
    const grandTotal = subtotal + delivery;
    return { totalItems, subtotal, delivery, grandTotal };
  }

  function renderCartAndSummary() {
    const container = document.getElementById("cartItemsContainer");
    container.innerHTML = "";

    if (state.cart.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent =
        "Your cart is empty. Add handmade products from the catalog or use the dropdown in the order form.";
      container.appendChild(empty);
    } else {
      state.cart.forEach((item) => {
        const product = getProductById(item.productId);
        if (!product) return;

        const row = document.createElement("div");
        row.className = "cart-item-row";

        const info = document.createElement("div");
        info.className = "cart-item-info";
        const nameEl = document.createElement("strong");
        nameEl.textContent = product.name;
        const subEl = document.createElement("span");
        subEl.textContent = `${product.id} • ${formatCurrency(product.price)} × ${item.quantity} = ${formatCurrency(product.price * item.quantity)}`;
        info.appendChild(nameEl);
        info.appendChild(subEl);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "qty-btn";
        minusBtn.setAttribute("aria-label", `Decrease quantity of ${product.name}`);
        minusBtn.textContent = "−";
        minusBtn.addEventListener("click", () => updateCartQuantity(product.id, -1));

        const qtySpan = document.createElement("span");
        qtySpan.style.minWidth = "20px";
        qtySpan.style.textAlign = "center";
        qtySpan.style.fontWeight = "700";
        qtySpan.textContent = item.quantity;

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "qty-btn";
        plusBtn.setAttribute("aria-label", `Increase quantity of ${product.name}`);
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => updateCartQuantity(product.id, 1));

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn btn-danger-outline btn-sm";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => removeFromCart(product.id));

        controls.appendChild(minusBtn);
        controls.appendChild(qtySpan);
        controls.appendChild(plusBtn);
        controls.appendChild(removeBtn);

        row.appendChild(info);
        row.appendChild(controls);
        container.appendChild(row);
      });
    }

    const totals = computeCartTotals();
    document.getElementById("navCartCount").textContent = totals.totalItems;
    document.getElementById("summaryItemCount").textContent = totals.totalItems;
    document.getElementById("summarySubtotal").textContent = formatCurrency(totals.subtotal);
    document.getElementById("summaryDelivery").textContent = formatCurrency(totals.delivery);
    document.getElementById("summaryGrandTotal").textContent = formatCurrency(totals.grandTotal);
  }

  // ---------- Form Submissions & DOM Order Confirmation ----------
  function handleArtisanSubmit(event) {
    event.preventDefault();

    const idEl = document.getElementById("artisanIdInput");
    const nameEl = document.getElementById("artisanNameInput");
    const catEl = document.getElementById("artisanCategorySelect");
    const locEl = document.getElementById("artisanLocationInput");
    const emailEl = document.getElementById("artisanEmailInput");
    const mobileEl = document.getElementById("artisanMobileInput");
    const bioEl = document.getElementById("artisanBioInput");
    const feedbackEl = document.getElementById("artisanFormFeedback");

    const normalizedId = idEl.value.trim().toUpperCase();
    idEl.value = normalizedId;

    let validId = validateByRule(
      idEl,
      document.getElementById("artisanIdError"),
      "artisanId",
      "Artisan ID"
    );
    if (validId && getArtisanById(normalizedId)) {
      validId = setFieldValidity(
        idEl,
        document.getElementById("artisanIdError"),
        `Artisan ID ${normalizedId} is already registered.`
      );
    }

    const validName = validateByRule(
      nameEl,
      document.getElementById("artisanNameError"),
      "name",
      "Artisan Name"
    );
    const validCat = setFieldValidity(
      catEl,
      document.getElementById("artisanCategoryError"),
      catEl.value ? "" : "Please select a craft category."
    );
    const validLoc = validateRequiredText(
      locEl,
      document.getElementById("artisanLocationError"),
      "Studio Location",
      3
    );
    const validEmail = validateByRule(
      emailEl,
      document.getElementById("artisanEmailError"),
      "email",
      "Email"
    );
    const validMobile = validateByRule(
      mobileEl,
      document.getElementById("artisanMobileError"),
      "mobile",
      "Mobile Number"
    );
    const validBio = validateRequiredText(
      bioEl,
      document.getElementById("artisanBioError"),
      "Craft Bio",
      10
    );

    if (
      !(validId && validName && validCat && validLoc && validEmail && validMobile && validBio)
    ) {
      setFormFeedback(
        feedbackEl,
        "error",
        "Please fix the highlighted validation errors before registering."
      );
      return;
    }

    const newArtisan = {
      id: normalizedId,
      name: nameEl.value.trim(),
      category: catEl.value,
      location: locEl.value.trim(),
      email: emailEl.value.trim(),
      mobile: mobileEl.value.trim(),
      bio: bioEl.value.trim()
    };

    state.artisans.push(newArtisan);
    renderArtisans();
    populateAllDropdowns();
    updateHeroStats();

    setFormFeedback(
      feedbackEl,
      "success",
      `Artisan "${newArtisan.name}" (${newArtisan.id}) registered successfully!`
    );
    showToast(`Registered artisan ${newArtisan.name}`);
    event.target.reset();
    [idEl, nameEl, catEl, locEl, emailEl, mobileEl, bioEl].forEach((el) =>
      el.classList.remove("input-valid")
    );
  }

  function renderOrderConfirmation(order) {
    const card = document.getElementById("orderConfirmationCard");
    card.innerHTML = "";

    const header = document.createElement("div");
    header.className = "order-conf-header";

    const title = document.createElement("h4");
    title.style.margin = "0";
    title.style.fontFamily = "var(--font-serif)";
    title.textContent = `Sample Order Confirmation • ${order.orderId}`;

    const badge = document.createElement("span");
    badge.className = "order-conf-badge";
    badge.textContent = "Confirmed";

    header.appendChild(title);
    header.appendChild(badge);
    card.appendChild(header);

    const customerPara = document.createElement("p");
    customerPara.style.margin = "0 0 0.6rem";
    customerPara.style.fontSize = "0.9rem";
    customerPara.textContent = `Customer: ${order.customerName} (${order.customerEmail}, +91 ${order.customerMobile}) | Delivery to: ${order.customerAddress}`;
    card.appendChild(customerPara);

    const table = document.createElement("table");
    table.className = "order-conf-table";
    const thead = document.createElement("thead");
    thead.innerHTML = "<tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr>";
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    order.items.forEach((item) => {
      const tr = document.createElement("tr");
      const nameTd = document.createElement("td");
      nameTd.textContent = `${item.name} (${item.productId})`;
      const qtyTd = document.createElement("td");
      qtyTd.textContent = item.quantity;
      const priceTd = document.createElement("td");
      priceTd.textContent = formatCurrency(item.price);
      const totalTd = document.createElement("td");
      totalTd.textContent = formatCurrency(item.price * item.quantity);
      tr.append(nameTd, qtyTd, priceTd, totalTd);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    card.appendChild(table);

    const totalsSummary = document.createElement("div");
    totalsSummary.style.fontSize = "0.92rem";
    totalsSummary.style.fontWeight = "700";
    totalsSummary.textContent = `Subtotal: ${formatCurrency(order.subtotal)}  +  Delivery Charge: ${formatCurrency(order.deliveryCharge)}  =  Grand Total Paid: ${formatCurrency(order.total)}`;
    card.appendChild(totalsSummary);

    card.classList.add("visible");
  }

  function handleOrderSubmit(event) {
    event.preventDefault();

    const nameEl = document.getElementById("customerNameInput");
    const emailEl = document.getElementById("customerEmailInput");
    const mobileEl = document.getElementById("customerMobileInput");
    const addressEl = document.getElementById("customerAddressInput");
    const feedbackEl = document.getElementById("orderFormFeedback");

    const validName = validateByRule(
      nameEl,
      document.getElementById("customerNameError"),
      "name",
      "Customer Name"
    );
    const validEmail = validateByRule(
      emailEl,
      document.getElementById("customerEmailError"),
      "email",
      "Customer Email"
    );
    const validMobile = validateByRule(
      mobileEl,
      document.getElementById("customerMobileError"),
      "mobile",
      "Mobile Number"
    );
    const validAddress = validateRequiredText(
      addressEl,
      document.getElementById("customerAddressError"),
      "Delivery Address",
      5
    );

    if (!(validName && validEmail && validMobile && validAddress)) {
      setFormFeedback(
        feedbackEl,
        "error",
        "Please resolve the customer validation errors above."
      );
      return;
    }

    // If cart is empty but a product is chosen in dropdown, add it cleanly
    if (state.cart.length === 0) {
      const selectedProductId = document.getElementById("orderProductSelect").value;
      const qty = Math.max(1, parseInt(document.getElementById("orderQuantityInput").value, 10) || 1);
      if (selectedProductId) {
        addToCart(selectedProductId, qty);
      }
    }

    if (state.cart.length === 0) {
      setFormFeedback(
        feedbackEl,
        "error",
        "Your cart is empty. Add at least one handmade product before placing an order."
      );
      return;
    }

    const totals = computeCartTotals();
    const orderItems = state.cart.map((item) => {
      const p = getProductById(item.productId);
      return {
        productId: p.id,
        name: p.name,
        price: p.price,
        quantity: item.quantity
      };
    });

    // Deduct stock
    state.cart.forEach((item) => {
      const p = getProductById(item.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - item.quantity);
      }
    });

    const orderRecord = {
      orderId: `ORD-2026-${1001 + state.orders.length}`,
      date: new Date().toISOString().slice(0, 10),
      customerName: nameEl.value.trim(),
      customerEmail: emailEl.value.trim(),
      customerMobile: mobileEl.value.trim(),
      customerAddress: addressEl.value.trim(),
      items: orderItems,
      subtotal: totals.subtotal,
      deliveryCharge: totals.delivery,
      total: totals.grandTotal
    };

    state.orders.push(orderRecord);
    state.cart = [];

    renderCartAndSummary();
    renderProductsSection();
    populateAllDropdowns();
    renderOrderConfirmation(orderRecord);

    setFormFeedback(
      feedbackEl,
      "success",
      `Order ${orderRecord.orderId} placed! See your sample confirmation below.`
    );
    showToast(`Order ${orderRecord.orderId} confirmed!`);
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    // Nav active link highlight
    const navLinks = document.querySelectorAll("#navLinks a");
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.forEach((l) => l.classList.remove("active"));
        link.classList.add("active");
      });
    });

    // Category reset
    document.getElementById("resetCategoryBtn").addEventListener("click", () => {
      state.filters.category = "All";
      document.getElementById("filterCategorySelect").value = "All";
      renderCategories();
      renderProductsSection();
    });

    // Product filter bar controls
    document.getElementById("filterCategorySelect").addEventListener("change", (e) => {
      state.filters.category = e.target.value;
      renderCategories();
      renderProductsSection();
    });

    document.getElementById("filterArtisanSelect").addEventListener("change", (e) => {
      state.filters.artisanId = e.target.value;
      renderProductsSection();
    });

    document.getElementById("filterPriceTier").addEventListener("change", (e) => {
      state.filters.priceTier = e.target.value;
      renderProductsSection();
    });

    document.getElementById("filterMaxPriceRange").addEventListener("input", (e) => {
      const val = Number(e.target.value);
      state.filters.maxPrice = val;
      document.getElementById("maxPriceLabel").textContent = `Up to ${formatCurrency(val)}`;
      renderProductsSection();
    });

    document.getElementById("clearFiltersBtn").addEventListener("click", () => {
      state.filters = { category: "All", artisanId: "All", priceTier: "all", maxPrice: 6000 };
      document.getElementById("filterCategorySelect").value = "All";
      document.getElementById("filterArtisanSelect").value = "All";
      document.getElementById("filterPriceTier").value = "all";
      document.getElementById("filterMaxPriceRange").value = "6000";
      document.getElementById("maxPriceLabel").textContent = "Up to ₹6,000";
      renderCategories();
      renderProductsSection();
    });

    // Order form dropdown cascading
    document.getElementById("orderCategorySelect").addEventListener("change", syncOrderProductDropdown);
    document.getElementById("orderArtisanSelect").addEventListener("change", syncOrderProductDropdown);

    document.getElementById("quickAddToCartBtn").addEventListener("click", () => {
      const productId = document.getElementById("orderProductSelect").value;
      const qty = Math.max(
        1,
        parseInt(document.getElementById("orderQuantityInput").value, 10) || 1
      );
      if (!productId) {
        showToast("Select a product from the dropdown first.");
        return;
      }
      addToCart(productId, qty);
    });

    document.getElementById("clearCartBtn").addEventListener("click", clearCart);

    // Forms & live blur validation
    document.getElementById("artisanForm").addEventListener("submit", handleArtisanSubmit);
    document.getElementById("orderForm").addEventListener("submit", handleOrderSubmit);

    document.getElementById("artisanIdInput").addEventListener("blur", (e) =>
      validateByRule(e.target, document.getElementById("artisanIdError"), "artisanId", "Artisan ID")
    );
    document.getElementById("artisanNameInput").addEventListener("blur", (e) =>
      validateByRule(e.target, document.getElementById("artisanNameError"), "name", "Artisan Name")
    );
    document.getElementById("artisanEmailInput").addEventListener("blur", (e) =>
      validateByRule(e.target, document.getElementById("artisanEmailError"), "email", "Email")
    );
    document.getElementById("artisanMobileInput").addEventListener("blur", (e) =>
      validateByRule(e.target, document.getElementById("artisanMobileError"), "mobile", "Mobile Number")
    );

    document.getElementById("customerNameInput").addEventListener("blur", (e) =>
      validateByRule(e.target, document.getElementById("customerNameError"), "name", "Customer Name")
    );
    document.getElementById("customerEmailInput").addEventListener("blur", (e) =>
      validateByRule(e.target, document.getElementById("customerEmailError"), "email", "Customer Email")
    );
    document.getElementById("customerMobileInput").addEventListener("blur", (e) =>
      validateByRule(e.target, document.getElementById("customerMobileError"), "mobile", "Mobile Number")
    );

    // Modal close events
    document.getElementById("closeArtisanModalBtn").addEventListener("click", closeArtisanModal);
    document.getElementById("artisanModal").addEventListener("click", (e) => {
      if (e.target.id === "artisanModal") closeArtisanModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeArtisanModal();
    });
  }

  // ---------- Initialize App ----------
  function init() {
    populateAllDropdowns();
    updateHeroStats();
    renderCategories();
    renderArtisans();
    renderProductsSection();
    renderCartAndSummary();
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
