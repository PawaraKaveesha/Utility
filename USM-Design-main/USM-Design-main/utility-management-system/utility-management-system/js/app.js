// js/app.js
// ----------------------------------------------------
// 1. Seed staff and customer data (including admin)
// ----------------------------------------------------
const STAFF_USERS = [
  {
    username: "admin",
    password: "admin123",
    role: "admin",
    name: "System Administrator"
  },
  {
    username: "reader_electricity",
    password: "reader123",
    role: "reader",
    name: "Electricity Reader",
    utility: "Electricity"
  },
  {
    username: "reader_water",
    password: "reader123",
    role: "reader",
    name: "Water Reader",
    utility: "Water"
  },
  {
    username: "reader_internet",
    password: "reader123",
    role: "reader",
    name: "Internet Reader",
    utility: "Internet"
  },
  // Four separate billing clerks for 3 utilities:
  {
    username: "billing_electricity",
    password: "electricity123",
    role: "billing",
    name: "Billing Clerk (Electricity)",
    utility: "Electricity"
  },
  {
    username: "billing_water",
    password: "water123",
    role: "billing",
    name: "Billing Clerk (Water)",
    utility: "Water"
  },
  {
    username: "billing_internet",
    password: "internet123",
    role: "billing",
    name: "Billing Clerk (Internet)",
    utility: "Internet"
  },
  {
    username: "payment_clerk",
    password: "payment123",
    role: "payment",
    name: "Payment Clerk"
  },
  {
    username: "manager_electricity",
    password: "manager123",
    role: "manager",
    name: "Electricity Manager",
    utility: "Electricity"
  },
  {
    username: "manager_internet",
    password: "manager123",
    role: "manager",
    name: "Internet Manager",
    utility: "Internet"
  },
  {
    username: "manager_water",
    password: "manager123",
    role: "manager",
    name: "Water Manager",
    utility: "Water"
  }
  // Add other managers or staff as desired...
];

// 10 default customers
const DEFAULT_CUSTOMERS = [
  { id: "C001", username: "cusamal",    password: "user1234", name: "Amal Perera",       address: "Colombo 01" },
  { id: "C002", username: "cusnimal",   password: "user1234", name: "Nimali Silva",      address: "Colombo 02" },
  { id: "C003", username: "cuskasun",   password: "user1234", name: "Kasun Jayasuriya",  address: "Colombo 03" },
  { id: "C004", username: "cusruwan",   password: "user1234", name: "Ruwan Fernando",    address: "Colombo 04" },
  { id: "C005", username: "cusdilini",  password: "user1234", name: "Dilini Peris",      address: "Colombo 05" },
  { id: "C006", username: "cusheshan",  password: "user1234", name: "Heshan Kumara",     address: "Colombo 06" },
  { id: "C007", username: "cussanduni", password: "user1234", name: "Sanduni Jayasri",   address: "Colombo 07" },
  { id: "C008", username: "cussupun",   password: "user1234", name: "Supun Madushan",    address: "Colombo 08" },
  { id: "C009", username: "cusishara",  password: "user1234", name: "Ishara Nadee",      address: "Colombo 09" },
  { id: "C010", username: "cusmalsha",  password: "user1234", name: "Malsha Ranasinghe", address: "Colombo 10" }
];

// Seed customers once
if (!localStorage.getItem("customers")) {
  localStorage.setItem("customers", JSON.stringify(DEFAULT_CUSTOMERS));
}

// ----------------------------------------------------
// 2. Helper functions
// ----------------------------------------------------
function getCustomers() {
  return JSON.parse(localStorage.getItem("customers") || "[]");
}
function saveCustomers(list) {
  localStorage.setItem("customers", JSON.stringify(list));
}
function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser") || "null");
}
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// ----------------------------------------------------
// 3. LOGIN PAGE LOGIC (index.html)
// ----------------------------------------------------
document.addEventListener("DOMContentLoaded", function () {
  const loginForm  = document.getElementById("loginForm");
  const signupLink = document.getElementById("goToSignup");
  const logoutBtn  = document.getElementById("logoutBtn");
  const signupForm = document.getElementById("signupForm");

  // On login page
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const username = document.getElementById("loginUsername").value.trim();
      const password = document.getElementById("loginPassword").value.trim();
      const errorEl  = document.getElementById("loginError");

      // 1) Try staff users
      const staff = STAFF_USERS.find(
        u => u.username === username && u.password === password
      );
      if (staff) {
        const user = {
          username: staff.username,
          name: staff.name,
          role: staff.role,
          utility: staff.utility || null,
          id: staff.id || null
        };
        setCurrentUser(user);
        window.location.href = "dashboard.html";
        return;
      }

      // 2) Try customers
      const customers = getCustomers();
      const customer = customers.find(
        c => c.username === username && c.password === password
      );
      if (customer) {
        const user = {
          username: customer.username,
          name: customer.name,
          role: "customer",
          id: customer.id,
          address: customer.address
        };
        setCurrentUser(user);
        window.location.href = "dashboard.html";
        return;
      }

      // 3) Invalid
      if (errorEl) {
        errorEl.textContent = "Invalid username or password";
      } else {
        alert("Invalid username or password");
      }
    });

    if (signupLink) {
      signupLink.addEventListener("click", function (e) {
        e.preventDefault();
        window.location.href = "signup.html";
      });
    }
  }

  // On signup page
  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const uField = document.getElementById("signupUsername");
      const pField = document.getElementById("signupPassword");
      const cField = document.getElementById("signupConfirm");
      const aField = document.getElementById("signupAddress");
      const err    = document.getElementById("signupError");
      const ok     = document.getElementById("signupSuccess");

      const username = uField.value.trim();
      const password = pField.value.trim();
      const confirm  = cField.value.trim();
      const address  = aField.value.trim();

      if (!username || !password || !confirm || !address) {
        err.textContent = "All fields are required.";
        ok.textContent = "";
        return;
      }
      if (password !== confirm) {
        err.textContent = "Passwords do not match.";
        ok.textContent = "";
        return;
      }

      // Prevent collisions with staff usernames
      if (STAFF_USERS.some(s => s.username === username)) {
        err.textContent = "This username is reserved for staff, pick another.";
        ok.textContent = "";
        return;
      }

      const customers = getCustomers();
      if (customers.some(c => c.username === username)) {
        err.textContent = "Username already exists.";
        ok.textContent = "";
        return;
      }

      // Create new customer with next ID
      const nextNumber = customers.length + 1;
      const id = "C" + String(nextNumber).padStart(3, "0");

      customers.push({
        id,
        username,
        password,
        name: username,   // simple; you can add separate full-name field
        address
      });
      saveCustomers(customers);

      err.textContent = "";
      ok.textContent  = "Account created successfully! You can log in now.";
      signupForm.reset();
    });
  }

  // Logout button (dashboard)
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      logout();
    });
  }

  // ----------------------------------------------------
  // 4. DASHBOARD INITIALIZATION (dashboard.html)
  // ----------------------------------------------------
  const onDashboard = document.getElementById("adminPanel") ||
                      document.getElementById("customerPanel");
  if (!onDashboard) return; // not on dashboard page

  const user = getCurrentUser();
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  const label = document.getElementById("currentUserLabel");
  if (label) {
    label.textContent = `${user.username} (${user.role})`;
  }

  const adminPanel    = document.getElementById("adminPanel");
  const readerPanel   = document.getElementById("readerPanel");
  const billingPanel  = document.getElementById("billingPanel");
  const paymentPanel  = document.getElementById("paymentPanel");
  const managerPanel  = document.getElementById("managerPanel");
  const customerPanel = document.getElementById("customerPanel");

  const allPanels = [adminPanel, readerPanel, billingPanel, paymentPanel, managerPanel, customerPanel];
  allPanels.forEach(p => p && p.classList.add("hidden"));

  // Build sidebar menu
  const menu = document.getElementById("menu");
  function getIconSVG(key) {
    const k = (key || "").toLowerCase();
    switch (k) {
      case 'madmin':
      case 'admin':
        return `
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"></path>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06A2 2 0 1 1 2.3 16.9l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09c.67 0 1.25-.39 1.51-1a1.65 1.65 0 0 0-.33-1.82l-.06-.06A2 2 0 1 1 6.7 2.3l.06.06c.47.47 1.11.66 1.72.53.6-.12 1.03-.63 1.03-1.27V1a2 2 0 1 1 4 0v.09c0 .64.43 1.15 1.03 1.27.61.13 1.25-.06 1.72-.53l.06-.06A2 2 0 1 1 21.7 7.1l-.06.06c-.47.47-.66 1.11-.53 1.72.12.6.63 1.03 1.27 1.03H23a2 2 0 1 1 0 4h-.09c-.64 0-1.15.43-1.27 1.03-.13.61.06 1.25.53 1.72z"></path>
          </svg>`;
      case 'mreader':
      case 'mreader':
      case 'reader':
        return `
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>`;
      case 'mbilling':
      case 'billing':
        return `
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
            <path d="M7 7h10M7 11h10M7 15h6"></path>
          </svg>`;
      case 'mpayment':
      case 'payment':
        return `
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="2" y="7" width="20" height="14" rx="2"></rect>
            <path d="M16 3v4M8 3v4"></path>
          </svg>`;
      case 'mmanager':
      case 'manager':
        return `
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 3v18h18"></path>
            <path d="M18 13v6M13 9v10M8 15v4"></path>
          </svg>`;
      case 'mcustomer':
      case 'customer':
        return `
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M4 21v-2a4 4 0 0 1 3-3.87"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>`;
      default:
        return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle></svg>`;
    }
  }
  function addMenuItem(id, labelText, panel) {
    if (!menu || !panel) return;
    const btn = document.createElement("button");
    btn.className = "menu-btn";
    // use SVG icon depending on id/label; set accessible label
    const icon = document.createElement('span');
    icon.className = 'menu-icon';
    icon.innerHTML = getIconSVG(id || labelText);
    btn.appendChild(icon);
    // label element (hidden until sidebar expands)
    const lbl = document.createElement('span');
    lbl.className = 'menu-label';
    lbl.textContent = labelText;
    btn.appendChild(lbl);
    btn.setAttribute('aria-label', labelText);
    btn.addEventListener("click", () => {
      allPanels.forEach(p => p && p.classList.add("hidden"));
      panel.classList.remove("hidden");
    });
    menu.appendChild(btn);
  }

  // Expand-on-hover behavior: toggle class on layout to widen sidebar
  const sidebarEl = document.querySelector('.sidebar');
  const layoutEl = document.querySelector('.layout');
  if (sidebarEl && layoutEl) {
    sidebarEl.addEventListener('mouseenter', () => layoutEl.classList.add('sidebar-expanded'));
    sidebarEl.addEventListener('mouseleave', () => layoutEl.classList.remove('sidebar-expanded'));
  }

  // ******* CHANGED SECTION STARTS HERE *******
  // Make admin also see and initialize managerPanel analytics
  if (user.role === "admin") {
    if (adminPanel) {
      adminPanel.classList.remove("hidden");
      addMenuItem("mAdmin", "Admin", adminPanel);
    }
    if (readerPanel) {
      readerPanel.classList.remove("hidden");
      addMenuItem("mReader", "Meter reading", readerPanel);
    }
    if (billingPanel) {
      billingPanel.classList.remove("hidden");
      addMenuItem("mBilling", "Billing", billingPanel);
    }
    if (paymentPanel) {
      paymentPanel.classList.remove("hidden");
      addMenuItem("mPayment", "Payments", paymentPanel);
    }
    if (managerPanel) {
      managerPanel.classList.remove("hidden");
      addMenuItem("mManager", "Analytics", managerPanel);
      // Initialize manager analytics for admin as well:
      if (typeof initManager === "function") {
        initManager();
      }
      const mt = document.getElementById("managerTitle");
      if (mt) {
        mt.textContent = "Admin analytics";
      }
    }
    // usually admin does not use customer view
  } else if (user.role === "reader") {
    if (readerPanel) {
      readerPanel.classList.remove("hidden");
      addMenuItem("mReader", "Meter reading", readerPanel);
      const labelR = document.getElementById("readerUtilityLabel");
      if (labelR && user.utility) {
        labelR.textContent = `You are the meter reader for ${user.utility}.`;
      }
    }
  } else if (user.role === "billing") {
    // Billing clerk: can access BOTH billing and payments
    if (billingPanel) {
      billingPanel.classList.remove("hidden");
      addMenuItem("mBilling", "Billing", billingPanel);
    }
    if (paymentPanel) {
      paymentPanel.classList.remove("hidden");
      addMenuItem("mPayment", "Payments", paymentPanel);
    }
  } else if (user.role === "payment") {
    if (paymentPanel) {
      paymentPanel.classList.remove("hidden");
      addMenuItem("mPayment", "Payments", paymentPanel);
    }
  } else if (user.role === "manager") {
    if (managerPanel) {
      managerPanel.classList.remove("hidden");
      addMenuItem("mManager", "Analytics", managerPanel);
      if (typeof initManager === "function") {
        initManager();
      }
      const mt = document.getElementById("managerTitle");
      if (mt && user.utility) {
        mt.textContent = `${user.utility} manager analytics`;
      }
    }
  } else if (user.role === "customer") {
    if (customerPanel) {
      customerPanel.classList.remove("hidden");
      addMenuItem("mCustomer", "My info", customerPanel);
      const n = document.getElementById("cusName");
      const a = document.getElementById("cusAddr");
      if (n) n.textContent = user.name || user.username;
      if (a) a.textContent = user.address || "";
    }
  }
  // ******* CHANGED SECTION ENDS HERE *******

  // Show admin panel for admin only
  document.addEventListener("DOMContentLoaded", function() {
    const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
    const adminPanel = document.getElementById("adminPanel");
    if (adminPanel) adminPanel.classList.toggle("hidden", !(user && user.role === "admin"));
    if (user && user.role === "admin") {
      // Populate rates form with saved rates or defaults
      const rates = JSON.parse(localStorage.getItem("utilityRates") || 
        '{"Water":20,"Electricity":20,"Gas":20}'
      );
      document.getElementById("rateWater").value = rates.Water;
      document.getElementById("rateElectricity").value = rates.Electricity;
      document.getElementById("rateGas").value = rates.Gas;

      document.getElementById("ratesForm").onsubmit = function(e) {
        e.preventDefault();
        const newRates = {
          Water: parseFloat(document.getElementById("rateWater").value),
          Electricity: parseFloat(document.getElementById("rateElectricity").value),
          Gas: parseFloat(document.getElementById("rateGas").value)
        };
        localStorage.setItem("utilityRates", JSON.stringify(newRates));
        document.getElementById("rateSaveMsg").textContent = "Updated rates saved!";
        setTimeout(() => { document.getElementById("rateSaveMsg").textContent = ""; }, 1800);
      };
    }
  });

});
