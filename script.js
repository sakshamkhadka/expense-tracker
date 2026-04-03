// 🔐 Protect page
const user = localStorage.getItem("user");
if (!user) {
  window.location.href = "login.html";
}

// Display user name
document.addEventListener('DOMContentLoaded', () => {
  const userName = localStorage.getItem("userName") || "User";
  const userElement = document.getElementById("userName");
  if (userElement) {
    userElement.textContent = userName;
  }
});

// 📊 Initialize data structure
const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Utilities', 'Health', 'Other'];
const DEFAULT_BUDGET = 5000; // Default budget per category

// Get or initialize data
function getTransactions() {
  return JSON.parse(localStorage.getItem("transactions")) || [];
}

function setTransactions(data) {
  localStorage.setItem("transactions", JSON.stringify(data));
}

function getBudgets() {
  let budgets = JSON.parse(localStorage.getItem("budgets")) || {};
  // Initialize all categories with default budget
  CATEGORIES.forEach(cat => {
    if (!budgets[cat]) budgets[cat] = DEFAULT_BUDGET;
  });
  return budgets;
}

function setBudgets(data) {
  localStorage.setItem("budgets", JSON.stringify(data));
}

// Logout
function logout() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

// Navigation
function goPage(page) {
  window.location.href = page;
}

// Highlight active tab
function highlightActiveTab() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll(".nav-item").forEach(item => {
    const href = item.getAttribute("onclick")?.match(/'([^']+)'/)?.[1] || '';
    if (href.includes(currentPage) || (currentPage === '' && href.includes('index.html'))) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });
}

// Call on page load
highlightActiveTab();

// Add Transaction
function addTransaction() {
  const desc = document.getElementById("desc")?.value;
  const amount = parseFloat(document.getElementById("amount")?.value);
  const type = document.getElementById("type")?.value || 'expense';
  const category = document.getElementById("category")?.value || 'Other';

  if (!desc || isNaN(amount) || amount === 0) {
    alert("Please enter valid description and amount");
    return;
  }

  const transactions = getTransactions();
  const finalAmount = type === 'expense' ? -Math.abs(amount) : Math.abs(amount);
  
  transactions.push({
    desc,
    amount: finalAmount,
    category,
    type,
    date: new Date().toISOString().split('T')[0],
    timestamp: new Date().getTime()
  });

  setTransactions(transactions);
  
  if (document.getElementById("desc")) {
    document.getElementById("desc").value = '';
    document.getElementById("amount").value = '';
  }

  render();
  alert("Transaction added successfully!");
}

// Render Transactions
function render() {
  const container = document.getElementById("transactions");
  if (!container) return;

  container.innerHTML = "<h3>Recent Transactions</h3>";

  let transactions = getTransactions();
  
  if (transactions.length === 0) {
    container.innerHTML += "<div class='empty-state'><p>No transactions yet. Add one to get started!</p></div>";
    updateBalance();
    return;
  }

  // Sort by timestamp (newest first)
  transactions.sort((a, b) => b.timestamp - a.timestamp);

  transactions.slice(0, 10).forEach(t => {
    const div = document.createElement("div");
    div.className = "item";
    const isIncome = t.amount > 0;

    div.innerHTML = `
      <div class="item-left">
        <span>${t.desc}</span>
        <span class="item-category">${t.category || 'N/A'} • ${t.date}</span>
      </div>
      <span class="${isIncome ? 'income' : 'expense'}">
        ${isIncome ? '+' : ''} Rs ${Math.abs(t.amount).toFixed(2)}
      </span>
    `;

    container.appendChild(div);
  });

  updateBalance();
}

// Update Balance
function updateBalance() {
  let transactions = getTransactions();
  let total = transactions.reduce((sum, t) => sum + t.amount, 0);
  
  const balanceEl = document.getElementById("balance");
  if (balanceEl) {
    balanceEl.textContent = "Rs " + total.toFixed(2);
  }
}


// Budget functions
function updateBudget(category, amount) {
  const budgets = getBudgets();
  budgets[category] = parseFloat(amount);
  setBudgets(budgets);
}

// Get budget status
function getBudgetStatus(category) {
  const transactions = getTransactions();
  const categoryTransactions = transactions.filter(t => t.category === category && t.amount < 0);
  const spent = Math.abs(categoryTransactions.reduce((sum, t) => sum + t.amount, 0));
  
  const budgets = getBudgets();
  const budget = budgets[category] || DEFAULT_BUDGET;
  const percentage = (spent / budget) * 100;
  
  return {
    spent,
    budget,
    percentage: Math.min(percentage, 100),
    status: percentage > 100 ? 'danger' : percentage > 80 ? 'warning' : 'normal'
  };
}

// Render Budget Section (for index.html)
function renderBudgetSection() {
  const container = document.getElementById("budget-section");
  if (!container) return;

  let html = '<h3>Budget Overview</h3><div class="budget-section">';

  CATEGORIES.forEach(category => {
    const status = getBudgetStatus(category);
    const danger = status.status === 'danger' ? ' danger' : '';
    const warning = status.status === 'warning' ? ' warning' : '';
    
    html += `
      <div class="budget-card">
        <h4>${category}</h4>
        <div class="budget-progress">
          <div class="budget-fill${danger}${warning}" style="width: ${status.percentage}%"></div>
        </div>
        <div class="budget-stats">
          <span>Rs ${status.spent.toFixed(0)}</span>
          <span>Rs ${status.budget.toFixed(0)}</span>
        </div>
      </div>
    `;
  });

  html += '</div>';
  container.innerHTML = html;
}

// Chart for Dashboard
function initMainChart() {
  const ctx = document.getElementById('barChart');
  if (!ctx) return;

  // Get last 6 months data
  const months = [];
  const data = [];
  const today = new Date();

  for (let i = 5; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });
    months.push(monthName);

    const monthTransactions = getTransactions().filter(t => {
      const tDate = new Date(t.date);
      return tDate.getFullYear() === date.getFullYear() && tDate.getMonth() === date.getMonth();
    });

    const monthExpenses = Math.abs(monthTransactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0));
    data.push(monthExpenses);
  }

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [{
        label: 'Monthly Expenses',
        data: data,
        borderRadius: 10,
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: '#667eea',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, labels: { color: '#636e72' } }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { color: '#636e72' },
          grid: { color: '#f0f0f0' }
        },
        x: { ticks: { color: '#636e72' }, grid: { display: false } }
      }
    }
  });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  render();
  renderBudgetSection();
  initMainChart();
});