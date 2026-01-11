document.querySelector('.send-btn').addEventListener('click', () => {
  fetch('/api/transfer.php', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      from: 1,
      to: 2,
      amount: document.querySelector('.transfer-input').value
    })
  })
  .then(res => res.json())
  .then(data => alert(data.status || data.error));
});
