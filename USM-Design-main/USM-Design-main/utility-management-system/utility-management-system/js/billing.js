// js/billing.js

function getStore(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}
function setStore(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

(function initBilling() {
  const panel = document.getElementById("billingPanel");
  if (!panel) return;

  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user || user.role !== "billing") return;

  function render() {
    const list = document.getElementById('billingList');
    list.innerHTML = '';
    let bills = getStore("bills");
    // --- Filter: only show this clerk's utility ---
    bills = bills.filter(b => b.utility === user.utility);
    bills.forEach((b, i) => {
      const approveDisabled = (b.paid < (b.total || b.baseBill || 0)) ? "disabled" : "";
      const notifyDisabled = (b.paid >= (b.total || b.baseBill || 0)) ? "disabled" : "";
      const card = document.createElement('div');
      card.className = 'bill-card';
      const customer = getStore('customers').find(c => c.id === b.customerId) || {};
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div><strong>${customer.name || b.customerId}</strong><div style="font-size:0.85rem;color:#9fb7ff">${b.customerId}</div></div>
          <div style="text-align:right"><div class="amount">Rs. ${( (b.total || b.baseBill || 0) ).toFixed(2)}</div><div style="font-size:0.82rem;color:#9ca3af">${b.month} • ${b.utility}</div></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;margin-top:8px;">
          <div><strong>Units:</strong> ${(b.units||0).toLocaleString()}</div>
          <div><strong>Paid:</strong> Rs. ${(b.paid||0).toFixed(2)}</div>
        </div>
        <div style="display:flex;gap:0.5rem;margin-top:10px;flex-wrap:wrap;">
          <button class="approveBtn btn small" data-idx="${i}" ${approveDisabled}>Approve</button>
          <button class="notifyBtn btn small" data-idx="${i}" ${notifyDisabled}>Notify</button>
          <button class="btn small downloadInvoiceBtn" data-bill-index="${i}">Download</button>
          <button class="details-toggle btn small" data-idx="${i}">Details ▾</button>
        </div>
        <div class="details-content hidden" style="margin-top:10px;color:#cfe8ff;">
          <div><strong>Address:</strong> ${customer.address || 'N/A'}</div>
          <div><strong>Notes:</strong> ${b.note || '—'}</div>
        </div>
      `;
      list.appendChild(card);
    });

    // attach details toggles
    list.querySelectorAll('.details-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.bill-card');
        if (!card) return;
        const details = card.querySelector('.details-content');
        details.classList.toggle('hidden');
        btn.textContent = details.classList.contains('hidden') ? 'Details ▾' : 'Details ▴';
      });
    });
  }

  // Initial render and update-on-focus
  render();
  window.addEventListener("focus", render);

  // Approve/Notify handlers
  document.addEventListener("click", function(e) {
    if (e.target.classList.contains("approveBtn")) {
      const idx = e.target.dataset.idx;
      let bills = getStore("bills");
      if (bills[idx] && bills[idx].paid >= (bills[idx].total || bills[idx].baseBill || 0)) {
        bills[idx].status = "Paid";
        setStore("bills", bills);
        document.getElementById(`status-${idx}`).innerText = "Paid";
      }
    }
    if (e.target.classList.contains("notifyBtn")) {
      const idx = e.target.dataset.idx;
      let bills = getStore("bills");
      if (bills[idx] && bills[idx].paid < (bills[idx].total || bills[idx].baseBill || 0)) {
        bills[idx].status = "Not Paid";
        setStore("bills", bills);
        document.getElementById(`status-${idx}`).innerText = "Not Paid";
        // Optionally add customer notification logic here
      }
    }
  });
})();

// PDF Invoice Download (unchanged)
document.addEventListener('click', async function(event) {
  if (event.target.classList.contains('downloadInvoiceBtn')) {
    const index = event.target.getAttribute('data-bill-index');
    const bills = getStore("bills");
    const bill = bills[index];
    if (!bill) {
      alert("Invoice data not found.");
      return;
    }
    await generatePDFInvoice(bill);
  }
});

async function generatePDFInvoice(bill) {
  // Fill the hidden invoice template fields
  document.getElementById('invCustomerId').textContent = bill.customerId;
  const customers = getStore("customers");
  const customer = customers.find(c => c.id === bill.customerId) || {};
  document.getElementById('invCustomerName').textContent = customer.name || "N/A";
  document.getElementById('invCustomerAddress').textContent = customer.address || "N/A";

  document.getElementById('invMonth').textContent = bill.month;
  document.getElementById('invUtility').textContent = bill.utility;
  document.getElementById('invUnits').textContent = bill.units || 0;
  document.getElementById('invTotal').textContent = (bill.baseBill || bill.total || 0).toFixed(2);
  document.getElementById('invAmountPaid').textContent = (bill.paid || 0).toFixed(2);
  document.getElementById('invOutstanding').textContent = ((bill.total || bill.baseBill || 0) - (bill.paid || 0)).toFixed(2);

  const invoice = document.getElementById('invoiceTemplate');
  invoice.style.display = 'block';

  const { jsPDF } = window.jspdf;
  const canvas = await html2canvas(invoice, { scale: 2 });
  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pageWidth - 20; // 10 mm margins each side
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth, pdfHeight);
  pdf.save(`Invoice_${bill.customerId}_${bill.month}_${bill.utility}.pdf`);

  invoice.style.display = 'none';
}
