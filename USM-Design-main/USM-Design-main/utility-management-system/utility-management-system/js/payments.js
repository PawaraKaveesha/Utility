// js/payments.js

function getStore(key){ return JSON.parse(localStorage.getItem(key) || "[]"); }
function setStore(key,val){ localStorage.setItem(key, JSON.stringify(val)); }

function calculateBill(units) { return units * 20; }

function getPreviousOutstanding(customerId, utility) {
  const bills = getStore("bills");
  const prev = bills.filter(x => x.customerId === customerId && x.utility === utility);
  if (!prev.length) return 0;
  return prev[prev.length - 1].outstanding;
}

(function initPayments(){
  const panel = document.getElementById("paymentPanel");
  if (!panel) return;
  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user || user.role !== "billing") return;

  const customers = JSON.parse(localStorage.getItem("customers"));
  const sel = document.getElementById("payCustomerSelect");
  customers.forEach(c => {
    const o = document.createElement("option");
    o.value = c.id; o.textContent = `${c.id} - ${c.name}`;
    sel.appendChild(o);
  });

  document.getElementById("paymentForm").addEventListener("submit", function(e){
    e.preventDefault();

    const cid = document.getElementById("payCustomerSelect").value;
    const month = document.getElementById("payMonthSelect").value;
    const util = document.getElementById("payUtilitySelect").value;
    const paid = Number(document.getElementById("payAmount").value);

    // Find meter reading
    const readings = getStore("readings");
    const reading = readings.find(r => r.customerId === cid && r.month === month && r.utility === util);
    if (!reading) {
      alert("No meter reading for this customer, month, and utility.");
      return;
    }
    const units = reading.units;
    const baseBill = calculateBill(units);

    const prevOutstanding = getPreviousOutstanding(cid, util);
    const currentBill = baseBill + prevOutstanding;

    // Outstanding logic
    let standing;
    if (paid === currentBill) {
      standing = 0;
    } else if (paid > currentBill) {
      standing = -(paid - currentBill); // negative: credit for next month
    } else {
      standing = currentBill - paid;    // positive: add to next bill
    }

    // Save bill
    const bills = getStore("bills");
    bills.push({
      customerId: cid, month, utility: util,
      units, baseBill, paid, outstanding: standing
    });
    setStore("bills", bills);

    document.getElementById("currentBillLabel").textContent =
      `Current bill (incl. previous): Rs. ${currentBill.toFixed(2)}`;
    document.getElementById("previousOutstandingLabel").textContent =
      `Previous outstanding: Rs. ${prevOutstanding.toFixed(2)}`;
    const text =
      standing > 0
        ? `New outstanding to carry: Rs. ${standing.toFixed(2)}`
        : standing < 0
          ? `Customer has credit: Rs. ${Math.abs(standing).toFixed(2)}`
          : "No outstanding, bill fully settled";
    document.getElementById("newOutstandingLabel").textContent = text;

    renderPaymentHistory(cid);
    e.target.reset();
  });

  function renderPaymentHistory(customerId) {
    const tbody = document.querySelector("#paymentHistoryTable tbody");
    tbody.innerHTML = "";
    const bills = getStore("bills").filter(b => b.customerId === customerId);
    bills.slice().reverse().forEach(b => {
      const status = b.outstanding > 0 ? "Pending" : "Paid";
      const tr = document.createElement("tr");
      tr.innerHTML =
        `<td>${b.month}</td><td>${b.utility}</td>` +
        `<td>Rs. ${b.paid}</td><td>${status}</td>`;
      tbody.appendChild(tr);
    });
  }
  // Default: show first customer
  renderPaymentHistory(customers[0].id);
})();
