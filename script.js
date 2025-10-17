const form = document.getElementById('transaction-form');
const transactionsList = document.getElementById('transactions-list');
const balanceEl = document.getElementById('balance');
const darkModeToggle = document.getElementById('darkModeToggle');

let transactions = [];
let balance = 0;
let animationFrameId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  loadFromLocalStorage();
  renderTransactions();
  updateBalance(0, true); // animate balance from 0 to current total
});

// Dark mode toggle
darkModeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const icon = darkModeToggle.querySelector('i');
  if (document.body.classList.contains('dark')) {
    icon.classList.replace('fa-moon', 'fa-sun');
  } else {
    icon.classList.replace('fa-sun', 'fa-moon');
  }
});

// Handle form submit
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nameInput = document.getElementById('name');
  const datetimeInput = document.getElementById('datetime');
  const descInput = document.getElementById('description');

  const name = nameInput.value.trim();
  const datetime = datetimeInput.value;
  const description = descInput.value.trim();

  if (!name || !datetime || !description) {
    alert('Please fill all fields correctly!');
    return;
  }

  const amount = extractAmount(name);
  if (amount === null) {
    alert("Name must start with '+' or '-' followed by amount number, e.g. '+500 Salary'");
    return;
  }

  const transaction = {
    id: Date.now(),
    name,
    datetime,
    description,
    amount,
  };

  transactions.unshift(transaction);
  saveToLocalStorage();

  renderTransactions();
  updateBalance(amount);

  form.reset();
});

// Extract amount from name string
function extractAmount(nameText) {
  const match = nameText.match(/^([+-])(\d+(\.\d{1,2})?)/);
  if (!match) return null;
  const sign = match[1] === '+' ? 1 : -1;
  return sign * parseFloat(match[2]);
}

// Render all transactions
function renderTransactions() {
  transactionsList.innerHTML = '';

  if (transactions.length === 0) {
    transactionsList.innerHTML = '<p class="no-transactions">No transactions yet. Add your first one!</p>';
    updateBalance(0, true);
    return;
  }

  for (const tr of transactions) {
    const trEl = document.createElement('div');
    trEl.className = 'transaction';

    // Left side (name + icon + description)
    const left = document.createElement('div');
    left.className = 'left';

    const nameEl = document.createElement('div');
    nameEl.className = 'name';

    // Choose icon by category keyword in name (basic example)
    const iconSpan = document.createElement('span');
    iconSpan.className = 'category-icon';
    iconSpan.style.marginRight = '6px';
    iconSpan.textContent = getCategoryIcon(tr.name.toLowerCase());
    nameEl.appendChild(iconSpan);

    const nameText = document.createTextNode(tr.name);
    nameEl.appendChild(nameText);

    const descEl = document.createElement('div');
    descEl.className = 'description';
    descEl.textContent = tr.description;

    left.appendChild(nameEl);
    left.appendChild(descEl);

    // Right side (price + datetime + delete)
    const right = document.createElement('div');
    right.className = 'right';

    const priceEl = document.createElement('div');
    priceEl.className = 'price';
    priceEl.classList.add(tr.amount >= 0 ? 'green' : 'red');
    priceEl.innerHTML = `&#x20B9; ${tr.amount >= 0 ? '+' : ''}${tr.amount.toFixed(2)}`;

    const dateEl = document.createElement('div');
    dateEl.className = 'datetime';
    dateEl.textContent = formatDatetime(tr.datetime);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '<i class="fa fa-trash"></i>';
    deleteBtn.title = 'Delete transaction';
    deleteBtn.setAttribute('aria-label', 'Delete transaction');

    deleteBtn.onclick = () => {
      deleteTransaction(tr.id);
    };

    right.appendChild(priceEl);
    right.appendChild(dateEl);
    trEl.appendChild(left);
    trEl.appendChild(right);
    trEl.appendChild(deleteBtn);

    transactionsList.appendChild(trEl);
  }
}

// Delete transaction by id
function deleteTransaction(id) {
  const index = transactions.findIndex(t => t.id === id);
  if (index !== -1) {
    const [removed] = transactions.splice(index, 1);
    saveToLocalStorage();
    renderTransactions();
    updateBalance(-removed.amount);
  }
}

// Save to localStorage
function saveToLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Load from localStorage
function loadFromLocalStorage() {
  const data = localStorage.getItem('transactions');
  if (data) {
    transactions = JSON.parse(data);
    balance = transactions.reduce((sum, t) => sum + t.amount, 0);
  }
}

// Format datetime nicely
function formatDatetime(datetime) {
  // Use Intl.DateTimeFormat if supported
  try {
    const dt = new Date(datetime);
    return new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(dt);
  } catch {
    return datetime;
  }
}

// Simple category icon helper (emoji)
function getCategoryIcon(name) {
  if (name.includes('mobile') || name.includes('recharge')) return '📱';
  if (name.includes('salary') || name.includes('pocket')) return '💰';
  if (name.includes('trip') || name.includes('travel')) return '✈️';
  if (name.includes('food') || name.includes('grocery')) return '🍔';
  if (name.includes('rent') || name.includes('house')) return '🏠';
  if (name.includes('bill') || name.includes('electricity') || name.includes('water')) return '💡';
  return '💵'; // default money icon
}

// Animate balance (count up/down)
function updateBalance(change, instant = false) {
  const oldBalance = balance;
  balance += change;

  if (instant) {
    balanceEl.innerHTML = `&#x20B9;${balance.toFixed(2)}<span>.00</span>`;
    return;
  }

  let start = null;
  const duration = 600; // ms
  const startBalance = oldBalance;
  const endBalance = balance;

  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }

  function animate(time) {
    if (!start) start = time;
    const progress = Math.min((time - start) / duration, 1);
    const current = startBalance + (endBalance - startBalance) * progress;
    balanceEl.innerHTML = `&#x20B9;${current.toFixed(2)}<span>.00</span>`;
    if (progress < 1) {
      animationFrameId = requestAnimationFrame(animate);
    }
  }

  animationFrameId = requestAnimationFrame(animate);
}
