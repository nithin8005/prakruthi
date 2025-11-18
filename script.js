const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const yearSpan = document.getElementById("year");
const dealerForm = document.getElementById("dealerForm");
const submitBtn = document.getElementById("submitBtn");
const countdownEls = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
};
const dealerTriggers = document.querySelectorAll("[data-auth-trigger='dealer']");
const authModal = document.getElementById("authModal");
const authClose = document.getElementById("authClose");
const authBackdrop = document.querySelector(".auth-modal__backdrop");
const authTabs = document.querySelectorAll("[data-auth-tab]");
const authForms = document.querySelectorAll(".auth-form");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const authStatus = document.getElementById("authStatus");
const authContinue = document.getElementById("authContinue");
const authResyncButtons = document.querySelectorAll("[data-auth-resync]");
const dealerAccessKey = "prakruthiDealerAccess";
const dealerRequestsKey = "prakruthiDealerRequests";
const dealerAccountsKey = "prakruthiDealerAccounts";
const lastDealerCredentialsKey = "prakruthiDealerLastCredentials";
let dealerRedirectTarget = "dealer.html";

if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
    });
  });
}

if (countdownEls.days && countdownEls.hours && countdownEls.minutes && countdownEls.seconds) {
  const now = new Date();
  const target = new Date(`${now.getFullYear()}-12-31T10:00:00+05:30`);
  const eventDate = now > target ? new Date(`${now.getFullYear() + 1}-12-31T10:00:00+05:30`) : target;

  const updateCountdown = () => {
    const diff = eventDate.getTime() - Date.now();
    if (diff <= 0) {
      countdownEls.days.textContent = "00";
      countdownEls.hours.textContent = "00";
      countdownEls.minutes.textContent = "00";
      countdownEls.seconds.textContent = "00";
      return;
    }
    const seconds = Math.floor(diff / 1000);
    const days = Math.floor(seconds / (3600 * 24));
    const hours = Math.floor((seconds % (3600 * 24)) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    countdownEls.days.textContent = String(days).padStart(2, "0");
    countdownEls.hours.textContent = String(hours).padStart(2, "0");
    countdownEls.minutes.textContent = String(minutes).padStart(2, "0");
    countdownEls.seconds.textContent = String(secs).padStart(2, "0");
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

if (dealerForm && submitBtn) {
  submitBtn.addEventListener("click", () => {
    const formData = new FormData(dealerForm);
    const name = formData.get("name") || "";
    const business = formData.get("business") || "";
    const phone = formData.get("phone") || "";
    const email = formData.get("email") || "";
    const location = formData.get("location") || "";
    const categoriesInterest = formData.get("categoriesInterest") || "";
    const message = formData.get("message") || "";

    const lines = [
      "Dealer Enquiry - Prakruthi Aqua Products",
      "",
      `Name: ${name}`,
      `Business: ${business}`,
      `Mobile: ${phone}`,
      email ? `Email: ${email}` : "",
      `Location: ${location}`,
      `Interested Categories: ${categoriesInterest}`,
      message ? `About Store: ${message}` : "",
    ].filter(Boolean);

    const text = encodeURIComponent(lines.join("\n"));
    const whatsappNumber = "919036993371";
    const url = `https://wa.me/${whatsappNumber}?text=${text}`;

    window.open(url, "_blank");
  });
}

const getDealerRequests = () => {
  try {
    return JSON.parse(localStorage.getItem(dealerRequestsKey) || "[]");
  } catch {
    return [];
  }
};

const saveDealerRequests = (requests) => {
  localStorage.setItem(dealerRequestsKey, JSON.stringify(requests));
};

const createDealerRequest = (payload) => {
  const requests = getDealerRequests();
  const newRequest = {
    id: `req-${Date.now()}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    ...payload,
  };
  requests.unshift(newRequest);
  saveDealerRequests(requests);
  return newRequest;
};

const updateDealerRequestStatus = (id, status, note) => {
  const requests = getDealerRequests();
  const targetIndex = requests.findIndex((request) => request.id === id);
  if (targetIndex === -1) return null;
  requests[targetIndex].status = status;
  requests[targetIndex].updatedAt = new Date().toISOString();
  if (note) {
    requests[targetIndex].note = note;
  }
  saveDealerRequests(requests);
  return requests[targetIndex];
};

const clearResolvedRequests = () => {
  const requests = getDealerRequests().filter((request) => request.status === "pending");
  saveDealerRequests(requests);
  return requests;
};

const normalizeEmail = (value = "") => value.trim().toLowerCase();
const normalizePhone = (value = "") => value.replace(/\D/g, "");

const buildContactMatch = (payload = {}) => {
  return {
    email: normalizeEmail(payload.email || payload.identifier || ""),
    phone: normalizePhone(payload.phone || payload.identifier || ""),
  };
};

const getDealerAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem(dealerAccountsKey) || "[]");
  } catch {
    return [];
  }
};

const saveDealerAccounts = (accounts) => {
  localStorage.setItem(dealerAccountsKey, JSON.stringify(accounts));
};

const registerDealerAccount = ({ fullName, email, phone, password }) => {
  const accounts = getDealerAccounts();
  const normalizedEmail = normalizeEmail(email);
  const normalizedPhone = normalizePhone(phone);
  const exists = accounts.find(
    (account) => account.email === normalizedEmail || account.phone === normalizedPhone
  );
  if (exists) {
    return { success: false, message: "Account already exists. Try logging in." };
  }
  const account = {
    id: `dealer-${Date.now()}`,
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: normalizedPhone,
    password,
    createdAt: new Date().toISOString(),
  };
  accounts.push(account);
  saveDealerAccounts(accounts);
  return { success: true, account };
};

const findDealerAccount = (identifier) => {
  const normalizedIdentifier = normalizeEmail(identifier);
  const normalizedPhone = normalizePhone(identifier);
  return getDealerAccounts().find(
    (account) =>
      account.email === normalizedIdentifier ||
      account.phone === normalizedPhone ||
      account.phone === identifier.trim()
  );
};

const findRequestForAccount = (account) => {
  if (!account) return null;
  const { email, phone } = account;
  const requests = getDealerRequests();
  return requests.find((request) => {
    const match = buildContactMatch(request);
    return (email && match.email && match.email === email) || (phone && match.phone && match.phone === phone);
  });
};

const syncDealerStatusFromRequest = (request) => {
  if (!request?.status) return;
  localStorage.setItem(dealerAccessKey, request.status);
};

const toggleModal = (open) => {
  if (!authModal) return;
  if (open) {
    authModal.classList.add("open");
    document.body.classList.add("modal-open");
  } else {
    authModal.classList.remove("open");
    document.body.classList.remove("modal-open");
  }
};

const setAuthTab = (tabName) => {
  authTabs.forEach((tab) => {
    const isActive = tab.dataset.authTab === tabName;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", isActive ? "true" : "false");
  });
  authForms.forEach((form) => {
    form.classList.toggle("active", form.id === `${tabName}Form`);
  });
};

const getDealerStatus = () => localStorage.getItem(dealerAccessKey);

const getStatusMessage = (status) => {
  switch (status) {
    case "pending":
      return "Request received. Waiting for admin approval.";
    case "approved":
      return "Access granted. You can enter the dealer portal.";
    case "rejected":
      return "Request declined. Please contact admin for assistance.";
    default:
      return "";
  }
};

const refreshAuthUI = (customMessage) => {
  const status = getDealerStatus();
  const requests = getDealerRequests();
  const pendingRequest = requests.find((request) => request.status === "pending");
  const lastDecision = requests.find((request) => request.status !== "pending");
  if (authStatus) {
    let detail = "";
    if (pendingRequest && status === "pending") {
      detail = `Submitted ${new Date(pendingRequest.createdAt).toLocaleString()}.`;
    } else if (lastDecision && status !== "pending") {
      detail = `${status === "approved" ? "Approved" : "Rejected"} on ${new Date(
        lastDecision.updatedAt || lastDecision.createdAt
      ).toLocaleString()}.`;
    }
    const baseMessage = customMessage ?? getStatusMessage(status);
    authStatus.textContent = [baseMessage, detail].filter(Boolean).join(" ");
  }
  if (authContinue) {
    authContinue.hidden = status !== "approved";
  }
};

const saveLastDealerCredentials = (identifier, password) => {
  if (!identifier) return;
  const payload = JSON.stringify({ identifier, password });
  localStorage.setItem(lastDealerCredentialsKey, payload);
};

const loadLastDealerCredentials = () => {
  try {
    const stored = localStorage.getItem(lastDealerCredentialsKey);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (!parsed?.identifier) return null;
    return parsed;
  } catch {
    return null;
  }
};

const hydrateLoginForm = () => {
  if (!loginForm) return;
  const identifierInput = loginForm.querySelector('[name="identifier"]');
  const passwordInput = loginForm.querySelector('[name="password"]');
  if (!identifierInput) return;
  const stored = loadLastDealerCredentials();
  if (!stored) return;
  identifierInput.value = stored.identifier;
  if (stored.password && passwordInput) {
    passwordInput.value = stored.password;
  }
};

const handlePendingSubmission = (message, payload) => {
  const currentStatus = getDealerStatus();
  if (currentStatus === "approved") {
    refreshAuthUI("Access already approved. Enter the dealer portal.");
    if (authContinue) {
      authContinue.hidden = false;
    }
    return;
  }
  localStorage.setItem(dealerAccessKey, "pending");
  if (payload) {
    createDealerRequest(payload);
  }
  refreshAuthUI(message);
};

if (dealerTriggers.length) {
  dealerTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const href = trigger.getAttribute("href") || "dealer.html";
      if (getDealerStatus() === "approved") {
        window.location.href = href;
        return;
      }
      dealerRedirectTarget = href;
      refreshAuthUI();
      setAuthTab("login");
      toggleModal(true);
    });
  });
}

if (authClose) {
  authClose.addEventListener("click", () => toggleModal(false));
}

if (authBackdrop) {
  authBackdrop.addEventListener("click", () => toggleModal(false));
}

if (authModal) {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && authModal.classList.contains("open")) {
      toggleModal(false);
    }
  });
}

if (authTabs.length) {
  authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setAuthTab(tab.dataset.authTab);
    });
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const identifier = (formData.get("identifier") || "").trim();
    const password = formData.get("password") || "";
    const account = findDealerAccount(identifier);
    if (!account) {
      refreshAuthUI("Account not found. Please sign up first.");
      return;
    }
    if (account.password !== password) {
      refreshAuthUI("Incorrect password. Please try again.");
      return;
    }
    saveLastDealerCredentials(identifier, password);
    const relatedRequest = findRequestForAccount(account);
    if (relatedRequest) {
      syncDealerStatusFromRequest(relatedRequest);
      if (relatedRequest.status === "approved") {
        refreshAuthUI("Access approved. Redirecting to dealer portal.");
        toggleModal(false);
        window.location.href = dealerRedirectTarget;
        return;
      }
      if (relatedRequest.status === "pending") {
        refreshAuthUI("Request already pending. Waiting for admin approval.");
        return;
      }
      if (relatedRequest.status === "rejected") {
        refreshAuthUI("Previous request rejected. Submitting a new request.");
      }
    } else if (getDealerStatus() === "approved") {
      refreshAuthUI("Access already approved. Redirecting to dealer portal.");
      toggleModal(false);
      window.location.href = dealerRedirectTarget;
      return;
    }
    handlePendingSubmission("Login successful. Waiting for admin approval.", {
      type: "login",
      identifier: account.email || account.phone,
      email: account.email,
      phone: account.phone,
      message: `Login request from ${account.fullName || "Dealer prospect"}`,
    });
    loginForm.reset();
  });
}

if (signupForm) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(signupForm);
    const fullName = (formData.get("fullName") || "").trim();
    const email = (formData.get("email") || "").trim();
    const phone = (formData.get("phone") || "").trim();
    const password = formData.get("newPassword") || "";
    const result = registerDealerAccount({ fullName, email, phone, password });
    if (!result.success) {
      refreshAuthUI(result.message);
      return;
    }
    const identifier = email || phone;
    saveLastDealerCredentials(identifier, password);
    handlePendingSubmission("Sign-up finished. Please login.", {
      type: "signup",
      fullName,
      email,
      phone,
      identifier: identifier,
      message: "New sign-up",
    });
    signupForm.reset();
    setAuthTab("login");
    hydrateLoginForm();
  });
}

if (authContinue) {
  authContinue.addEventListener("click", () => {
    if (getDealerStatus() === "approved") {
      window.location.href = dealerRedirectTarget;
      toggleModal(false);
    } else {
      refreshAuthUI("Access not approved yet.");
    }
  });
}

if (authResyncButtons.length) {
  authResyncButtons.forEach((button) => {
    button.addEventListener("click", () => {
      refreshAuthUI("Refreshing status...");
    });
  });
}

refreshAuthUI();

const startStatusPolling = () => {
  const poll = () => {
    const status = getDealerStatus();
    refreshAuthUI();
    if (status !== "approved") {
      setTimeout(poll, 4000);
    }
  };
  poll();
};

startStatusPolling();

if (document.body.classList.contains("dealer-page")) {
  if (getDealerStatus() !== "approved") {
    showToast("Dealer portal access requires admin approval. Redirecting to home page.", "warning", 2000);
    setTimeout(() => {
      window.location.replace("index.html");
    }, 2000);
  }
}

// Admin dashboard logic
const adminList = document.getElementById("requestList");
const adminEmpty = document.getElementById("requestEmpty");
const adminStatus = document.getElementById("adminStatus");
const counterPending = document.getElementById("requestCounterPending");
const counterApproved = document.getElementById("requestCounterApproved");
const counterRejected = document.getElementById("requestCounterRejected");
const clearRequestsBtn = document.getElementById("clearRequests");
const adminLiveBanner = document.getElementById("adminLiveBanner");
const adminLiveToggle = document.getElementById("adminLiveToggle");

const renderAdminRequests = () => {
  if (!adminList) return;
  const requests = getDealerRequests();
  const pending = requests.filter((request) => request.status === "pending");
  const approved = requests.filter((request) => request.status === "approved");
  const rejected = requests.filter((request) => request.status === "rejected");

  if (counterPending) counterPending.textContent = pending.length;
  if (counterApproved) counterApproved.textContent = approved.length;
  if (counterRejected) counterRejected.textContent = rejected.length;

  if (adminEmpty) {
    adminEmpty.style.display = requests.length ? "none" : "flex";
  }
  if (adminList) {
    adminList.style.display = requests.length ? "grid" : "none";
  }

  adminList.innerHTML = requests
    .map((request) => {
      const date = new Date(request.createdAt).toLocaleString();
      const isPending = request.status === "pending";
      const actions = isPending
        ? `
            <div class="admin-request-actions">
              <button class="btn btn-secondary" data-action="approve">Approve</button>
              <button class="btn btn-outline" data-action="reject">Reject</button>
            </div>
          `
        : `<p class="admin-request-note">Request ${request.status} on ${new Date(
            request.updatedAt || request.createdAt
          ).toLocaleString()}</p>`;
      return `
        <article class="admin-request-card" data-request-id="${request.id}">
          <div class="admin-request-meta">
            <span class="badge-status ${request.status}">${request.status}</span>
            <span>${request.type || "signup"}</span>
            <span>${date}</span>
            ${request.phone ? `<span>${request.phone}</span>` : ""}
            ${request.email ? `<span>${request.email}</span>` : ""}
          </div>
          <h3>${request.fullName || request.business || request.identifier || "Dealer prospect"}</h3>
          <p>${request.message || "No additional notes"}</p>
          ${actions}
        </article>
      `;
    })
    .join("");
};

if (adminList) {
  adminList.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;
    const requestCard = actionButton.closest("[data-request-id]");
    if (!requestCard) return;
    const id = requestCard.dataset.requestId;
    const action = actionButton.dataset.action;
    if (action === "approve") {
      updateDealerRequestStatus(id, "approved");
      localStorage.setItem(dealerAccessKey, "approved");
      localStorage.setItem("dealerLastDecisionAt", Date.now().toString());
      if (adminStatus) adminStatus.textContent = "Request approved. Dealer portal unlocked for user.";
    } else if (action === "reject") {
      updateDealerRequestStatus(id, "rejected");
      localStorage.setItem(dealerAccessKey, "rejected");
      localStorage.setItem("dealerLastDecisionAt", Date.now().toString());
      if (adminStatus) adminStatus.textContent = "Request rejected. Access blocked.";
    }
    renderAdminRequests();
  });
}

if (clearRequestsBtn) {
  clearRequestsBtn.addEventListener("click", () => {
    clearResolvedRequests();
    if (adminStatus) adminStatus.textContent = "Cleared processed requests.";
    renderAdminRequests();
  });
}

if (adminList) {
  renderAdminRequests();
}

hydrateLoginForm();

// Toast Notification System
const showToast = (message, type = "success", duration = 3000) => {
  // Create toast container if it doesn't exist
  let toastContainer = document.getElementById("toastContainer");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.id = "toastContainer";
    toastContainer.className = "toast-container";
    document.body.appendChild(toastContainer);
  }

  // Create toast element
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
  // Add icon based on type
  let icon = "";
  if (type === "success") {
    icon = "✓";
  } else if (type === "error") {
    icon = "✗";
  } else if (type === "warning") {
    icon = "⚠";
  } else {
    icon = "ℹ";
  }

  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" aria-label="Close">&times;</button>
  `;

  // Add to container
  toastContainer.appendChild(toast);

  // Trigger animation
  setTimeout(() => {
    toast.classList.add("show");
  }, 10);

  // Close button functionality
  const closeBtn = toast.querySelector(".toast-close");
  const closeToast = () => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.remove();
    }, 300);
  };

  closeBtn.addEventListener("click", closeToast);

  // Auto remove after duration
  setTimeout(() => {
    if (toast.parentNode) {
      closeToast();
    }
  }, duration);
};

// Product Management System
const productsKey = "prakruthiProducts";
const ordersKey = "prakruthiOrders";
const notificationsKey = "prakruthiNotifications";

// Initialize default products if none exist
const getDefaultProducts = () => [
  { id: "prod-1", name: "Breath Easy", category: "Medicine", price: 90, discount: 10, minOrder: 50, stock: 1000 },
  { id: "prod-2", name: "Anti Bacto Clear", category: "Medicine", price: 14.25, discount: 5, minOrder: 50, stock: 1000 },
  { id: "prod-3", name: "Methylene Blue", category: "Medicine", price: 90, discount: 10, minOrder: 50, stock: 1000 },
  { id: "prod-4", name: "Algae Assassin", category: "Medicine", price: 4.50, discount: 10, minOrder: 50, stock: 1000 },
  { id: "prod-5", name: "Shrimp-E", category: "Fish Food", price: 135, discount: 10, minOrder: 50, stock: 1000 },
  { id: "prod-6", name: "Blood Worms", category: "Fish Food", price: 120, discount: 8, minOrder: 50, stock: 1000 },
  { id: "prod-7", name: "Micro Bites", category: "Fish Food", price: 100, discount: 10, minOrder: 50, stock: 1000 },
  { id: "prod-8", name: "Foxtail Seeds", category: "Birds Food", price: 450, discount: 10, minOrder: 50, stock: 1000 },
  { id: "prod-9", name: "Mix Seeds", category: "Birds Food", price: 400, discount: 10, minOrder: 50, stock: 1000 },
  { id: "prod-10", name: "Sunflower Seeds", category: "Birds Food", price: 350, discount: 10, minOrder: 50, stock: 1000 }
];

const getProducts = () => {
  try {
    const stored = localStorage.getItem(productsKey);
    if (!stored) {
      const defaultProducts = getDefaultProducts();
      saveProducts(defaultProducts);
      return defaultProducts;
    }
    return JSON.parse(stored);
  } catch {
    const defaultProducts = getDefaultProducts();
    saveProducts(defaultProducts);
    return defaultProducts;
  }
};

const saveProducts = (products) => {
  localStorage.setItem(productsKey, JSON.stringify(products));
};

const updateProduct = (id, updates) => {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates };
  saveProducts(products);
  return products[index];
};

const getOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(ordersKey) || "[]");
  } catch {
    return [];
  }
};

const saveOrders = (orders) => {
  localStorage.setItem(ordersKey, JSON.stringify(orders));
};

const saveOrder = (order) => {
  const orders = getOrders();
  const newOrder = {
    id: `order-${Date.now()}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    ...order
  };
  orders.unshift(newOrder);
  saveOrders(orders);
  
  // Create notification for admin
  createNotification({
    type: "new_order",
    message: `New order placed: ${order.items.length} items, Total: ₹${order.total}`,
    orderId: newOrder.id,
    dealerName: order.dealerName || "Unknown Dealer"
  });
  
  // Create notification for dealer
  createDealerNotification({
    type: "order_placed",
    message: `Your order #${newOrder.id} has been placed successfully!`,
    orderId: newOrder.id
  });
  
  return newOrder;
};

const updateOrderStatus = (orderId, status) => {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === orderId);
  if (index === -1) return null;
  orders[index].status = status;
  orders[index].updatedAt = new Date().toISOString();
  saveOrders(orders);
  
  const order = orders[index];
  
  // Create notification for dealer when order is approved
  if (status === "approved") {
    createDealerNotification({
      type: "order_approved",
      message: `Your order #${orderId} has been approved! Your order will be delivered in 3 to 4 days.`,
      orderId: orderId
    });
  } else if (status === "rejected") {
    createDealerNotification({
      type: "order_rejected",
      message: `Your order #${orderId} has been rejected. Please contact admin for details.`,
      orderId: orderId
    });
  }
  
  return orders[index];
};

const getNotifications = () => {
  try {
    return JSON.parse(localStorage.getItem(notificationsKey) || "[]");
  } catch {
    return [];
  }
};

const saveNotifications = (notifications) => {
  localStorage.setItem(notificationsKey, JSON.stringify(notifications));
};

const createNotification = (notification) => {
  const notifications = getNotifications();
  const newNotification = {
    id: `notif-${Date.now()}`,
    read: false,
    createdAt: new Date().toISOString(),
    ...notification
  };
  notifications.unshift(newNotification);
  saveNotifications(notifications);
  return newNotification;
};

const markNotificationAsRead = (id) => {
  const notifications = getNotifications();
  const index = notifications.findIndex(n => n.id === id);
  if (index !== -1) {
    notifications[index].read = true;
    saveNotifications(notifications);
  }
};

const markAllNotificationsAsRead = () => {
  const notifications = getNotifications();
  notifications.forEach(n => n.read = true);
  saveNotifications(notifications);
};

// Dealer Notifications
const dealerNotificationsKey = "prakruthiDealerNotifications";

const getDealerNotifications = () => {
  try {
    return JSON.parse(localStorage.getItem(dealerNotificationsKey) || "[]");
  } catch {
    return [];
  }
};

const saveDealerNotifications = (notifications) => {
  localStorage.setItem(dealerNotificationsKey, JSON.stringify(notifications));
};

const createDealerNotification = (notification) => {
  const notifications = getDealerNotifications();
  const newNotification = {
    id: `dealer-notif-${Date.now()}`,
    read: false,
    createdAt: new Date().toISOString(),
    ...notification
  };
  notifications.unshift(newNotification);
  saveDealerNotifications(notifications);
  return newNotification;
};

const markDealerNotificationAsRead = (id) => {
  const notifications = getDealerNotifications();
  const index = notifications.findIndex(n => n.id === id);
  if (index !== -1) {
    notifications[index].read = true;
    saveDealerNotifications(notifications);
  }
};

const markAllDealerNotificationsAsRead = () => {
  const notifications = getDealerNotifications();
  notifications.forEach(n => n.read = true);
  saveDealerNotifications(notifications);
};

// Dealer Page - Products Display
if (document.body.classList.contains("dealer-page")) {
  const productsContainer = document.getElementById("productsContainer");
  const cartContainer = document.getElementById("cartContainer");
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const orderForm = document.getElementById("orderForm");
  const dealerNotificationsContainer = document.getElementById("dealerNotificationsContainer");
  const dealerNotificationCount = document.getElementById("dealerNotificationCount");
  const dealerOrdersContainer = document.getElementById("dealerOrdersContainer");
  let cart = JSON.parse(localStorage.getItem("dealerCart") || "{}");

  const renderProducts = () => {
    if (!productsContainer) return;
    const products = getProducts();
    
    productsContainer.innerHTML = products.map(product => {
      const discountedPrice = product.price * (1 - product.discount / 100);
      return `
        <div class="product-card" data-product-id="${product.id}">
          <div class="product-header">
            <h3>${product.name}</h3>
            <span class="product-category">${product.category}</span>
          </div>
          <div class="product-price">
            <span class="price-original">₹${product.price.toFixed(2)}</span>
            <span class="price-discounted">₹${discountedPrice.toFixed(2)}</span>
            <span class="discount-badge">${product.discount}% off</span>
          </div>
          <p class="product-min-order">Minimum Order: ${product.minOrder} units</p>
          <div class="product-quantity">
            <label>Quantity:</label>
            <input type="number" 
                   class="quantity-input" 
                   data-product-id="${product.id}"
                   min="${product.minOrder}" 
                   value="${cart[product.id] || product.minOrder}"
                   step="1"
                   inputmode="numeric">
          </div>
          <button class="btn btn-add-to-cart" data-product-id="${product.id}">
            ${cart[product.id] ? "Update Cart" : "Add to Cart"}
          </button>
        </div>
      `;
    }).join("");

    // Add event listeners
    productsContainer.querySelectorAll(".btn-add-to-cart").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const productId = btn.dataset.productId;
        const quantityInput = productsContainer.querySelector(`.quantity-input[data-product-id="${productId}"]`);
        const quantity = parseInt(quantityInput.value) || 0;
        const product = products.find(p => p.id === productId);
        
        if (quantity < product.minOrder) {
          showToast(`Minimum order quantity is ${product.minOrder} units for ${product.name}`, "warning");
          quantityInput.value = product.minOrder;
          return;
        }
        
        cart[productId] = quantity;
        localStorage.setItem("dealerCart", JSON.stringify(cart));
        updateCart();
        // Update button text without re-rendering entire product list
        btn.textContent = "Update Cart";
        showToast(`${product.name} added to cart!`, "success");
      });
    });
  };

  const updateCart = () => {
    if (!cartItems || !cartTotal) return;
    const products = getProducts();
    const cartItemsList = Object.entries(cart).map(([productId, quantity]) => {
      const product = products.find(p => p.id === productId);
      if (!product) return null;
      const discountedPrice = product.price * (1 - product.discount / 100);
      const subtotal = discountedPrice * quantity;
      return { product, quantity, subtotal };
    }).filter(Boolean);

    if (cartItemsList.length === 0) {
      cartItems.innerHTML = "<p>Your cart is empty</p>";
      cartTotal.textContent = "₹0.00";
      return;
    }

    cartItems.innerHTML = cartItemsList.map(item => {
      const discountedPrice = item.product.price * (1 - item.product.discount / 100);
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.product.name}</h4>
            <p>₹${discountedPrice.toFixed(2)} × ${item.quantity} = ₹${item.subtotal.toFixed(2)}</p>
          </div>
          <button class="btn-remove" data-product-id="${item.product.id}">Remove</button>
        </div>
      `;
    }).join("");

    const total = cartItemsList.reduce((sum, item) => sum + item.subtotal, 0);
    cartTotal.textContent = `₹${total.toFixed(2)}`;

    // Add remove buttons
    cartItems.querySelectorAll(".btn-remove").forEach(btn => {
      btn.addEventListener("click", () => {
        delete cart[btn.dataset.productId];
        localStorage.setItem("dealerCart", JSON.stringify(cart));
        updateCart();
        renderProducts();
      });
    });
  };

  if (orderForm) {
    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const products = getProducts();
      const cartItemsList = Object.entries(cart).map(([productId, quantity]) => {
        const product = products.find(p => p.id === productId);
        if (!product) return null;
        const discountedPrice = product.price * (1 - product.discount / 100);
        return {
          productId: product.id,
          productName: product.name,
          quantity,
          price: discountedPrice,
          subtotal: discountedPrice * quantity
        };
      }).filter(Boolean);

      if (cartItemsList.length === 0) {
        showToast("Your cart is empty!", "warning");
        return;
      }

      const total = cartItemsList.reduce((sum, item) => sum + item.subtotal, 0);
      const formData = new FormData(orderForm);
      const dealerName = formData.get("dealerName") || "Unknown";
      const dealerPhone = formData.get("dealerPhone") || "";
      const dealerAddress = formData.get("dealerAddress") || "";

      const order = {
        dealerName,
        dealerPhone,
        dealerAddress,
        items: cartItemsList,
        total: total.toFixed(2),
        subtotal: total.toFixed(2)
      };

      saveOrder(order);
      cart = {};
      localStorage.setItem("dealerCart", JSON.stringify(cart));
      updateCart();
      renderProducts();
      orderForm.reset();
      showToast("Order placed successfully! Admin will be notified.", "success", 4000);
      // Refresh notifications and orders
      if (dealerNotificationsContainer) renderDealerNotifications();
      if (dealerOrdersContainer) renderDealerOrders();
    });
  }

  const renderDealerNotifications = () => {
    if (!dealerNotificationsContainer) return;
    const notifications = getDealerNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;
    
    if (dealerNotificationCount) {
      dealerNotificationCount.textContent = unreadCount;
      dealerNotificationCount.style.display = unreadCount > 0 ? "inline-block" : "none";
    }

    const navNotificationCount = document.getElementById("navNotificationCount");
    if (navNotificationCount) {
      navNotificationCount.textContent = unreadCount;
      navNotificationCount.style.display = unreadCount > 0 ? "inline-block" : "none";
    }

    if (notifications.length === 0) {
      dealerNotificationsContainer.innerHTML = "<p>No notifications</p>";
      return;
    }

    dealerNotificationsContainer.innerHTML = `
      <div class="notifications-header">
        <h3>Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}</h3>
      </div>
      <div class="notifications-list">
        ${notifications.map(notif => `
          <div class="notification-item ${notif.read ? 'read' : 'unread'}" data-notification-id="${notif.id}">
            <div class="notification-content">
              <p><strong>${notif.message}</strong></p>
              <small>${new Date(notif.createdAt).toLocaleString()}</small>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  };

  const renderDealerOrders = () => {
    if (!dealerOrdersContainer) return;
    const orders = getOrders();
    
    if (orders.length === 0) {
      dealerOrdersContainer.innerHTML = "<p>No orders yet</p>";
      return;
    }

    dealerOrdersContainer.innerHTML = `
      <div class="orders-header">
        <h2>My Orders (${orders.length})</h2>
      </div>
      <div class="orders-list">
        ${orders.map(order => {
          let deliveryMessage = "";
          if (order.status === "approved") {
            deliveryMessage = '<div class="delivery-message"><strong>✓ Approved!</strong> Your order will be delivered in 3 to 4 days.</div>';
          } else if (order.status === "rejected") {
            deliveryMessage = '<div class="delivery-message rejected"><strong>✗ Rejected</strong> Please contact admin for details.</div>';
          } else {
            deliveryMessage = '<div class="delivery-message pending"><strong>⏳ Pending</strong> Waiting for admin approval.</div>';
          }
          
          return `
            <div class="order-card" data-order-id="${order.id}">
              <div class="order-header">
                <h3>Order #${order.id}</h3>
                <span class="order-status ${order.status}">${order.status}</span>
              </div>
              ${deliveryMessage}
              <div class="order-details">
                <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
                ${order.updatedAt ? `<p><strong>Updated:</strong> ${new Date(order.updatedAt).toLocaleString()}</p>` : ''}
              </div>
              <div class="order-items">
                <h4>Items:</h4>
                <ul>
                  ${order.items.map(item => `
                    <li>${item.productName} - Qty: ${item.quantity} × ₹${item.price.toFixed(2)} = ₹${item.subtotal.toFixed(2)}</li>
                  `).join("")}
                </ul>
                <p class="order-total"><strong>Total: ₹${order.total}</strong></p>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  };

  if (productsContainer) {
    renderProducts();
    updateCart();
    
    // Track which input is currently focused to prevent re-rendering
    let focusedInput = null;
    
    // Listen for storage changes to update products in real-time
    window.addEventListener("storage", () => {
      if (!focusedInput) {
        renderProducts();
        updateCart();
        renderDealerNotifications();
        renderDealerOrders();
      }
    });
    
    // Poll for changes (for same-tab updates) - but don't re-render if input is focused
    setInterval(() => {
      if (!focusedInput) {
        renderProducts();
        updateCart();
        renderDealerNotifications();
        renderDealerOrders();
      }
    }, 2000);
    
    // Track focus on quantity inputs
    document.addEventListener("focusin", (e) => {
      if (e.target.classList.contains("quantity-input")) {
        focusedInput = e.target;
      }
    });
    
    // Clear focus tracking when input loses focus
    document.addEventListener("focusout", (e) => {
      if (e.target.classList.contains("quantity-input")) {
        // Small delay to allow any pending operations to complete
        setTimeout(() => {
          focusedInput = null;
        }, 100);
      }
    });
  }

  if (dealerNotificationsContainer) {
    renderDealerNotifications();
    setInterval(renderDealerNotifications, 2000);
  }

  if (dealerOrdersContainer) {
    renderDealerOrders();
    setInterval(renderDealerOrders, 2000);
  }
}

// Admin Page - Product Management
if (document.body.classList.contains("admin-page")) {
  const productsAdminContainer = document.getElementById("productsAdminContainer");
  const notificationsContainer = document.getElementById("notificationsContainer");
  const notificationCount = document.getElementById("notificationCount");
  const ordersContainer = document.getElementById("ordersContainer");

  const renderAdminProducts = () => {
    if (!productsAdminContainer) return;
    const products = getProducts();
    
    productsAdminContainer.innerHTML = `
      <div class="admin-products-header">
        <h2>Product Management</h2>
        <p>Edit products, prices, and discounts. Changes reflect immediately on dealer page.</p>
      </div>
      <div class="admin-products-grid">
        ${products.map(product => {
          const discountedPrice = product.price * (1 - product.discount / 100);
          return `
            <div class="admin-product-card" data-product-id="${product.id}">
              <h3>${product.name}</h3>
              <p class="product-category-admin">${product.category}</p>
              <div class="admin-product-form">
                <label>
                  Price (₹):
                  <input type="number" 
                         class="admin-input" 
                         data-field="price" 
                         data-product-id="${product.id}"
                         value="${product.price}" 
                         step="0.01" 
                         min="0">
                </label>
                <label>
                  Discount (%):
                  <input type="number" 
                         class="admin-input" 
                         data-field="discount" 
                         data-product-id="${product.id}"
                         value="${product.discount}" 
                         step="1" 
                         min="0" 
                         max="100">
                </label>
                <label>
                  Min Order:
                  <input type="number" 
                         class="admin-input" 
                         data-field="minOrder" 
                         data-product-id="${product.id}"
                         value="${product.minOrder}" 
                         step="1" 
                         min="1">
                </label>
                <label>
                  Stock:
                  <input type="number" 
                         class="admin-input" 
                         data-field="stock" 
                         data-product-id="${product.id}"
                         value="${product.stock}" 
                         step="1" 
                         min="0">
                </label>
                <p class="calculated-price">Final Price: ₹${discountedPrice.toFixed(2)}</p>
                <button class="btn btn-save-product" data-product-id="${product.id}">Save Changes</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    // Add event listeners for auto-save on change
    productsAdminContainer.querySelectorAll(".admin-input").forEach(input => {
      input.addEventListener("change", () => {
        const productId = input.dataset.productId;
        const field = input.dataset.field;
        const value = field === "price" || field === "discount" ? parseFloat(input.value) : parseInt(input.value);
        updateProduct(productId, { [field]: value });
        
        // Update calculated price
        const product = getProducts().find(p => p.id === productId);
        const card = input.closest(".admin-product-card");
        const calculatedPriceEl = card.querySelector(".calculated-price");
        if (calculatedPriceEl && product) {
          const discountedPrice = product.price * (1 - product.discount / 100);
          calculatedPriceEl.textContent = `Final Price: ₹${discountedPrice.toFixed(2)}`;
        }
      });
    });

    productsAdminContainer.querySelectorAll(".btn-save-product").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.textContent = "Saved!";
        setTimeout(() => {
          btn.textContent = "Save Changes";
        }, 2000);
      });
    });
  };

  const renderNotifications = () => {
    if (!notificationsContainer) return;
    const notifications = getNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;
    
    if (notificationCount) {
      notificationCount.textContent = unreadCount;
      notificationCount.style.display = unreadCount > 0 ? "inline-block" : "none";
    }

    if (notifications.length === 0) {
      notificationsContainer.innerHTML = "<p>No notifications</p>";
      return;
    }

    notificationsContainer.innerHTML = `
      <div class="notifications-header">
        <h3>Notifications (${unreadCount} unread)</h3>
        ${unreadCount > 0 ? '<button class="btn btn-secondary" id="markAllRead">Mark all as read</button>' : ''}
      </div>
      <div class="notifications-list">
        ${notifications.map(notif => `
          <div class="notification-item ${notif.read ? 'read' : 'unread'}" data-notification-id="${notif.id}">
            <div class="notification-content">
              <p><strong>${notif.message}</strong></p>
              <small>${new Date(notif.createdAt).toLocaleString()}</small>
              ${notif.orderId ? `<a href="#orders" class="view-order-link">View Order</a>` : ''}
            </div>
            ${!notif.read ? '<button class="btn-mark-read" data-notification-id="' + notif.id + '">Mark as read</button>' : ''}
          </div>
        `).join("")}
      </div>
    `;

    notificationsContainer.querySelectorAll(".btn-mark-read").forEach(btn => {
      btn.addEventListener("click", () => {
        markNotificationAsRead(btn.dataset.notificationId);
        renderNotifications();
      });
    });

    const markAllReadBtn = document.getElementById("markAllRead");
    if (markAllReadBtn) {
      markAllReadBtn.addEventListener("click", () => {
        markAllNotificationsAsRead();
        renderNotifications();
      });
    }
  };

  const renderOrders = () => {
    if (!ordersContainer) return;
    const orders = getOrders();
    
    if (orders.length === 0) {
      ordersContainer.innerHTML = "<p>No orders yet</p>";
      return;
    }

    ordersContainer.innerHTML = `
      <div class="orders-header">
        <h2>Orders (${orders.length})</h2>
      </div>
      <div class="orders-list">
        ${orders.map(order => `
          <div class="order-card" data-order-id="${order.id}">
            <div class="order-header">
              <h3>Order #${order.id}</h3>
              <span class="order-status ${order.status}">${order.status}</span>
            </div>
            <div class="order-details">
              <p><strong>Dealer:</strong> ${order.dealerName}</p>
              <p><strong>Phone:</strong> ${order.dealerPhone || "N/A"}</p>
              <p><strong>Address:</strong> ${order.dealerAddress || "N/A"}</p>
              <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <div class="order-items">
              <h4>Items:</h4>
              <ul>
                ${order.items.map(item => `
                  <li>${item.productName} - Qty: ${item.quantity} × ₹${item.price.toFixed(2)} = ₹${item.subtotal.toFixed(2)}</li>
                `).join("")}
              </ul>
              <p class="order-total"><strong>Total: ₹${order.total}</strong></p>
            </div>
            <div class="order-actions">
              ${order.status === "pending" ? `
                <button class="btn btn-secondary" data-order-action="approve" data-order-id="${order.id}">Approve</button>
                <button class="btn btn-outline" data-order-action="reject" data-order-id="${order.id}">Reject</button>
              ` : `
                <p class="order-status-note">Order ${order.status} on ${new Date(order.updatedAt || order.createdAt).toLocaleString()}</p>
              `}
            </div>
          </div>
        `).join("")}
      </div>
    `;

    ordersContainer.querySelectorAll("[data-order-action]").forEach(btn => {
      btn.addEventListener("click", () => {
        const orderId = btn.dataset.orderId;
        const action = btn.dataset.orderAction;
        const status = action === "approve" ? "approved" : "rejected";
        updateOrderStatus(orderId, status);
        renderOrders();
        renderNotifications();
        showToast(`Order ${status} successfully!`, "success");
      });
    });
  };

  if (productsAdminContainer) {
    renderAdminProducts();
    setInterval(renderAdminProducts, 1000);
  }

  if (notificationsContainer) {
    renderNotifications();
    setInterval(renderNotifications, 2000);
  }

  if (ordersContainer) {
    renderOrders();
    setInterval(renderOrders, 2000);
  }
}