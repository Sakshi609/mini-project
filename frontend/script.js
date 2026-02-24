const API_URL = "http://localhost:5000/expenses";

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const expenseList = document.getElementById("expenseList");
const totalSpan = document.getElementById("total");
const monthlyTotalSpan = document.getElementById("monthlyTotal");
const yearlyTotalSpan = document.getElementById("yearlyTotal");


let chart;

// Add expense
document.getElementById("addBtn").addEventListener("click", async () => {
  const title = titleInput.value;
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;

  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, amount, category, date }),
  });

  titleInput.value = "";
  amountInput.value = "";
  categoryInput.value = "";
  dateInput.value = "";

  loadExpenses();
});

// Load expenses
async function loadExpenses() {
  const res = await fetch(API_URL);
  const expenses = await res.json();

  // Total
  // Total
const total = expenses.reduce((sum, e) => sum + e.amount, 0);
totalSpan.innerText = total;

// Monthly Total
const currentMonth = new Date().getMonth();
const currentYear = new Date().getFullYear();

const monthlyTotal = expenses
  .filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  })
  .reduce((sum, e) => sum + e.amount, 0);

monthlyTotalSpan.innerText = monthlyTotal;

// Yearly Total
const yearlyTotal = expenses
  .filter((e) => {
    const d = new Date(e.date);
    return d.getFullYear() === currentYear;
  })
  .reduce((sum, e) => sum + e.amount, 0);

yearlyTotalSpan.innerText = yearlyTotal;


  // List
  expenseList.innerHTML = "";
  expenses.forEach((e) => {
    const div = document.createElement("div");
    div.classList.add("expense-card");

    div.innerHTML = `
      <div>
        <div class="expense-title">${e.title} - ₹${e.amount}</div>
        <div class="expense-meta">${e.category} | ${e.date}</div>
      </div>
      <div>
        <button onclick="deleteExpense(${e.id})" class="btn-danger">Delete</button>
        <button onclick="editExpense(${e.id})" class="btn-warning">Edit</button>
      </div>
    `;
    expenseList.appendChild(div);
  });

  updateChart(expenses);
}

// Delete
async function deleteExpense(id) {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  loadExpenses();
}

// Edit
async function editExpense(id) {
  const newTitle = prompt("New Title:");
  const newAmount = prompt("New Amount:");
  const newCategory = prompt("New Category:");
  const newDate = prompt("New Date (YYYY-MM-DD):");

  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: newTitle,
      amount: parseFloat(newAmount),
      category: newCategory,
      date: newDate,
    }),
  });

  loadExpenses();
}

// Chart
function updateChart(expenses) {
  const categories = {};
  expenses.forEach((e) => {
    categories[e.category] = (categories[e.category] || 0) + e.amount;
  });

  const labels = Object.keys(categories);
  const data = Object.values(categories);

  if (chart) chart.destroy();

  const ctx = document.getElementById("chart").getContext("2d");
  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels,
      datasets: [
        {
          data,
        },
      ],
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

// Load on start
loadExpenses();
