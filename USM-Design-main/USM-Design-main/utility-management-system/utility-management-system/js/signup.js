document.getElementById("signupForm").addEventListener("submit", function(e){
  e.preventDefault();

  const username = document.getElementById("newusername").value.trim();
  const password = document.getElementById("newpassword").value.trim();
  const fullName = document.getElementById("fullname").value.trim();
  const address = document.getElementById("address").value.trim();
  const errorBox = document.getElementById("signupError");

  errorBox.textContent = "";

  // Field validation
  if(username.length < 4) {
    errorBox.textContent = "Username must be at least 4 characters.";
    return;
  }
  if(password.length < 6) {
    errorBox.textContent = "Password must be at least 6 characters.";
    return;
  }
  if(fullName.length < 2) {
    errorBox.textContent = "Please enter your real name.";
    return;
  }
  if(address.length < 4) {
    errorBox.textContent = "Address too short.";
    return;
  }

  // Prevent admin/staff usernames!
  if (["admin","billing_clerk","reader_electricity","reader_water","reader_internet","reader_telecom",
       "manager_electricity","manager_water","manager_internet","manager_telecom"].includes(username)) {
    errorBox.textContent = "This username is reserved for staff, not for customers.";
    return;
  }
  // Check for existing username among USERS (staff) and customer list
  const staffStr = localStorage.getItem("USERS");
  let staff = [];
  if(staffStr) {
    staff = JSON.parse(staffStr);
  }
  const customers = JSON.parse(localStorage.getItem("customers") || "[]");
  if (
    staff.find(u=>u.username===username) ||
    customers.find(c=>c.username===username)
  ) {
    errorBox.textContent = "Username already exists.";
    return;
  }

  // Generate a new unique customer id:
  let id = "C" + String(customers.length + 1).padStart(3, "0");

  // Save in customers
  customers.push({
    id,
    username,
    password,
    name: fullName,
    address
  });
  localStorage.setItem("customers", JSON.stringify(customers));

  // Show confirmation and redirect to login
  errorBox.style.color = "#15803d";
  errorBox.textContent = "Sign up successful! You can now log in.";
  setTimeout(()=>window.location.href="index.html", 2000);
});
