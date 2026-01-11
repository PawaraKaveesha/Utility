(function initManager() {
  document.addEventListener("DOMContentLoaded", function () {
    const panel = document.getElementById("managerPanel");
    if (!panel) return;

    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user || (user.role !== "manager" && user.role !== "admin")) return;

    // Set Dashboard Title
    const titleEl = document.getElementById("managerTitle");
    if (titleEl) {
      if (user.role === "admin") {
        titleEl.textContent = "Admin analytics dashboard";
      } else {
        titleEl.textContent = `${user.utility} manager dashboard`;
      }
    }

    // Fill Customer Dropdown
    const customers = JSON.parse(localStorage.getItem("customers") || "[]");
    const sel = document.getElementById("managerCustomerSelect");
    if (sel) {
      sel.innerHTML = "";
      customers.forEach(c => {
        const o = document.createElement("option");
        o.value = c.id;
        o.textContent = `${c.id} - ${c.name}`;
        sel.appendChild(o);
      });
    }

    const months = [
      "January","February","March","April","May","June",
      "July","August","September","October","November","December"
    ];
    let bills = JSON.parse(localStorage.getItem("bills") || "[]");
    if (user.role === "manager") {
      bills = bills.filter(b => b.utility === user.utility);
    }

    // Yearly Revenue Chart
    const monthTotals = months.map(month =>
      bills.filter(b => b.month === month).reduce((acc, b) => acc + (b.baseBill || 0), 0)
    );
    const ctxYear = document.getElementById("yearChart");
    if (ctxYear) {
      new Chart(ctxYear, {
        type: "line",
        data: {
          labels: months,
          datasets: [{
            label: "Revenue (Rs.)",
            data: monthTotals,
            borderColor: "#2563eb",
            backgroundColor: "#3b82f6",
            fill: false,
            tension: 0.3
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }

    // Customer Usage Chart
    const ctxCust = document.getElementById("customerMonthChart");
    let custChart = null;
    if (ctxCust) {
      custChart = new Chart(ctxCust, {
        type: "bar",
        data: {
          labels: months,
          datasets: [{
            label: "Customer usage (units)",
            data: [],
            backgroundColor: "#fbbf24"
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }

    // Chart Update Button
    const btn = document.getElementById("managerCustomerBtn");
    if (btn && sel && custChart) {
      btn.addEventListener("click", function(e) {
        e.preventDefault();
        const cid = sel.value;
        const byMonth = months.map(month =>
          bills.filter(b => b.customerId === cid && b.month === month)
               .reduce((sum, b) => sum + (b.units || 0), 0)
        );
        custChart.data.datasets[0].data = byMonth;
        custChart.update();
      });
    }
  });
})();
