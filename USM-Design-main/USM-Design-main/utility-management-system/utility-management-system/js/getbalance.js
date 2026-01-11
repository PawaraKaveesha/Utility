fetch('/api/balance.php?account_id=1')
  .then(res => res.json())
  .then(data => document.getElementById('balance').innerText = `LKR ${data.balance}`);
