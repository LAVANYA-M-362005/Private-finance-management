// ===== Global Variables =====
let chart = null;

// ===== Format Currency in INR =====
function formatINR(amount) {
    return "₹" + amount.toLocaleString("en-IN");
}

// ===== Load Budget Data from localStorage =====
function loadBudget() {
    let budgetData = JSON.parse(localStorage.getItem("budget"));
    if (budgetData) {
        let totalExpenses = budgetData.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        document.getElementById("display-budget").textContent = formatINR(budgetData.amount);
        document.getElementById("display-expenses").textContent = formatINR(totalExpenses);
        document.getElementById("display-remaining").textContent = formatINR(budgetData.amount - totalExpenses);
        renderExpenses(budgetData.expenses);
        updateChart(budgetData.expenses);
    } else {
        document.getElementById("display-budget").textContent = formatINR(0);
        document.getElementById("display-expenses").textContent = formatINR(0);
        document.getElementById("display-remaining").textContent = formatINR(0);
        document.getElementById("expense-table-body").innerHTML = "";
        updateChart([]);
    }
}

// ===== Set Budget =====
document.getElementById("budget-form").addEventListener("submit", function (e) {
    e.preventDefault();
    let existingBudget = localStorage.getItem("budget");
    if (existingBudget) {
        alert("Delete your existing budget before creating a new one.");
        return;
    }
    let amount = parseFloat(document.getElementById("buget-amount").value);
    if (amount > 0) {
        let data = { amount: amount, expenses: [] };
        localStorage.setItem("budget", JSON.stringify(data));
        loadBudget();
        document.getElementById("buget-amount").value = "";
    } else {
        alert("Please enter a valid budget amount.");
    }
});

// ===== Delete Budget =====
document.getElementById("delete-budget").addEventListener("click", function () {
    if (confirm("Are you sure you want to delete your budget and all expenses?")) {
        localStorage.removeItem("budget");
        loadBudget();
    }
});

// ===== Add Expense =====
document.getElementById("expense-form").addEventListener("submit", function (e) {
    e.preventDefault();
    let budgetData = JSON.parse(localStorage.getItem("budget"));
    if (!budgetData) {
        alert("Please set a budget first.");
        return;
    }
    let title = document.getElementById("expense-title").value.trim();
    let amount = parseFloat(document.getElementById("expense-number").value);
    let category = document.getElementById("category").value;

    if (title && amount > 0 && category) {
        budgetData.expenses.push({ title, amount, category });
        localStorage.setItem("budget", JSON.stringify(budgetData));
        loadBudget();
        document.getElementById("expense-title").value = "";
        document.getElementById("expense-number").value = "";
        document.getElementById("category").value = "";
    } else {
        alert("Please fill in all fields.");
    }
});

// ===== Render Expense List =====
function renderExpenses(expenses) {
    let tbody = document.getElementById("expense-table-body");
    tbody.innerHTML = "";
    expenses.forEach((exp, index) => {
        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${exp.title}</td>
            <td>${formatINR(exp.amount)}</td>
            <td>${exp.category}</td>
            <td><button class="action-btn" onclick="deleteExpense(${index})">Delete</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// ===== Delete Expense =====
function deleteExpense(index) {
    let budgetData = JSON.parse(localStorage.getItem("budget"));
    budgetData.expenses.splice(index, 1);
    localStorage.setItem("budget", JSON.stringify(budgetData));
    loadBudget();
}

// ===== Update Chart =====
function updateChart(expenses) {
    let ctx = document.getElementById("expense-chart").getContext("2d");
    let categoryTotals = {};
    expenses.forEach(exp => {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    let labels = Object.keys(categoryTotals);
    let data = Object.values(categoryTotals);

    if (chart) {
        chart.destroy();
    }

    if (labels.length > 0) {
        chart = new Chart(ctx, {
            type: "pie",
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF"]
                }]
            },
            options: {
                responsive: false, // Disable automatic resizing
                maintainAspectRatio: false // Allow manual width/height control
            }
        });
    }
}

// ===== Dark Mode Toggle =====
document.getElementById("toggle-dark").addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
});

// ===== On Page Load =====
window.onload = loadBudget;
