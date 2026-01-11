// js/reader.js

function getStore(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}
function setStore(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

(function initReader() {
  const panel = document.getElementById("readerPanel");
  if (!panel) return;

  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user || user.role !== "reader") return;

  // Show assigned utility
  document.getElementById("readerUtilityLabel").textContent =
    "Assigned utility: " + user.utility;

  // Populate customer select dropdown
  const customers = getStore("customers");
  const sel = document.getElementById("readerCustomerId");
  sel.innerHTML = "";
  customers.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.id} - ${c.name}`;
    sel.appendChild(opt);
  });

  // Render recent readings for this utility
  function renderTable() {
    const list = document.getElementById('readerList');
    list.innerHTML = '';
    const readings = getStore("readings")
      .filter(r => r.utility === user.utility)
      .slice(-12)
      .reverse();
    readings.forEach((r, idx) => {
      const card = document.createElement('div');
      card.className = 'reading-card';
      card.innerHTML = `
        <div class="meta"><div class="label">${r.customerId}</div><div class="label">${r.month}</div></div>
        <div><strong>Utility:</strong> ${r.utility}</div>
        <div class="units">${Number(r.units).toLocaleString()} units</div>
        <div class="actions">
          <button class="btn small downloadInvoiceBtn" data-bill-index="${idx}">Invoice</button>
          <button class="details-toggle btn small" data-idx="${idx}">Details ▾</button>
        </div>
        <div class="details-content hidden" style="margin-top:8px;color:#cfe8ff;">
          <div><strong>Customer:</strong> ${(getStore('customers').find(c=>c.id===r.customerId)||{}).name||r.customerId}</div>
          <div><strong>Notes:</strong> Reading saved for ${r.month}</div>
        </div>
      `;
      list.appendChild(card);
    });

    // toggle handlers
    list.querySelectorAll('.details-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(btn.dataset.idx);
        const card = btn.closest('.reading-card');
        const details = card.querySelector('.details-content');
        if (!details) return;
        details.classList.toggle('hidden');
        btn.textContent = details.classList.contains('hidden') ? 'Details ▾' : 'Details ▴';
      });
    });
  }

  // On new reading submission
  const form = document.getElementById("readerForm");
  if (form) {
    form.addEventListener("submit", function(e) {
      e.preventDefault();
      const customerId = sel.value;
      const month = document.getElementById("readerMonth").value;
      const units = Number(document.getElementById("readerUnits").value || 0);
      if (!customerId || !month || units < 0) {
        alert("Invalid input.");
        return;
      }
      // Save the reading for history
      const readings = getStore("readings");
      readings.push({
        customerId,
        month,
        utility: user.utility,
        units
      });
      setStore("readings", readings);

      // --- Create/update bill for this customer/utility/month ---
      let bills = getStore("bills");
      let bill = bills.find(
        b => b.customerId === customerId && b.month === month && b.utility === user.utility
      );
    const utilityRates = JSON.parse(localStorage.getItem("utilityRates") || '{"Water":20,"Electricity":20,"Gas":20,"Telecom":20}');
const rate = utilityRates[user.utility] || 20;
; // per unit (change per utility as needed)
      if (!bill) {
        bill = {
          customerId,
          month,
          utility: user.utility,
          units,
          total: units * rate,
          paid: 0,
          status: "Unpaid"
        };
        bills.push(bill);
      } else {
        bill.units = units;
        bill.total = units * rate;
        bill.status = (bill.paid >= bill.total) ? "Paid" : ((bill.paid > 0) ? "Awaiting Approval" : "Unpaid");
      }
      setStore("bills", bills);

      renderTable();
      form.reset();
      alert("Reading saved and bill updated.");
    });
  }
  renderTable();
})();
