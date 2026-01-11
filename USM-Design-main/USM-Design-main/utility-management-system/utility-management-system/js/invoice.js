// js/invoice.js

async function generatePDFInvoice(bill) {
  // Fill HTML template with bill data
  document.getElementById('invCustomerId').textContent = bill.customerId;
  
  // Try to get customer full name and address
  const customers = JSON.parse(localStorage.getItem("customers") || "[]");
  const customer = customers.find(c => c.id === bill.customerId) || {};
  document.getElementById('invCustomerName').textContent = customer.name || "N/A";
  document.getElementById('invCustomerAddress').textContent = customer.address || "N/A";

  document.getElementById('invMonth').textContent = bill.month;
  document.getElementById('invUtility').textContent = bill.utility;
  document.getElementById('invUnits').textContent = bill.units || 0;
  document.getElementById('invTotal').textContent = bill.baseBill.toFixed(2);
  document.getElementById('invAmountPaid').textContent = bill.paid.toFixed(2);
  document.getElementById('invOutstanding').textContent = (bill.outstanding || 0).toFixed(2);

  const invoice = document.getElementById('invoiceTemplate');
  invoice.style.display = 'block';

  // Use html2canvas and jsPDF to generate PDF from invoice HTML
  const { jsPDF } = window.jspdf;

  const canvas = await html2canvas(invoice, { scale: 2 });
  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF('p', 'mm', 'a4');

  // Calculate image dimensions to fit A4 page size
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pageWidth - 20; // 10mm margin left & right
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth, pdfHeight);
  pdf.save(`Invoice_${bill.customerId}_${bill.month}_${bill.utility}.pdf`);

  invoice.style.display = 'none';
}

// Hook examplar: Attach event handlers to Download buttons after table rendering
document.addEventListener('click', function(event){
  if(event.target.classList.contains('downloadInvoiceBtn')){
    const index = event.target.getAttribute('data-bill-index');
    const bills = JSON.parse(localStorage.getItem("bills") || "[]");
    const bill = bills[index];
    if(bill){
      generatePDFInvoice(bill);
    } else {
      alert("Invoice data not found");
    }
  }
});
