/**
 * AuraFinance - Core Logic, Charting & State Management
 * Fully functional Fintech Expense Tracker using Vanilla JS
 */

// ==========================================================================
// 1. Core State & Constants
// ==========================================================================

const CATEGORIES = {
  expense: [
    { value: 'food', label: 'Food', icon: 'utensils' },
    { value: 'shopping', label: 'Shopping', icon: 'shopping-bag' },
    { value: 'travel', label: 'Travel', icon: 'plane' },
    { value: 'bills', label: 'Bills', icon: 'credit-card' },
    { value: 'entertainment', label: 'Entertainment', icon: 'clapperboard' },
    { value: 'health', label: 'Health', icon: 'heart-pulse' },
    { value: 'education', label: 'Education', icon: 'graduation-cap' },
    { value: 'other', label: 'Other', icon: 'help-circle' }
  ],
  income: [
    { value: 'salary', label: 'Salary', icon: 'briefcase' },
    { value: 'freelance', label: 'Freelance', icon: 'laptop' },
    { value: 'business', label: 'Business', icon: 'building' },
    { value: 'investments', label: 'Investments', icon: 'trending-up' },
    { value: 'other', label: 'Other', icon: 'help-circle' }
  ]
};

// Global State
let state = {
  transactions: [],
  budgetLimit: 0,
  currencySymbol: '$',
  theme: 'dark',
  filters: {
    search: '',
    type: 'all',
    category: 'all',
    dateStart: '',
    dateEnd: '',
    amountMin: '',
    amountMax: '',
    sortBy: 'date-desc'
  },
  editingId: null
};

// Chart Global Instances
let charts = {
  doughnut: null,
  bar: null,
  line: null
};

// ==========================================================================
// 2. DOM Elements Selection
// ==========================================================================

const dom = {
  // Theme & Global
  html: document.documentElement,
  themeToggle: document.getElementById('theme-toggle'),
  currencySelector: document.getElementById('currency-selector'),
  exportCsvBtn: document.getElementById('export-csv-btn'),
  currentDateText: document.getElementById('current-date-text'),
  
  // Dashboard Metrics
  totalBalance: document.getElementById('total-balance'),
  totalIncome: document.getElementById('total-income'),
  totalExpenses: document.getElementById('total-expenses'),
  savingsRate: document.getElementById('savings-rate'),
  balanceTrend: document.getElementById('balance-trend'),
  incomePercentageVal: document.getElementById('income-percentage-val'),
  budgetProgressPercent: document.getElementById('budget-progress-percent'),
  budgetProgressFill: document.getElementById('budget-progress-fill'),
  savingsProgressFill: document.getElementById('savings-progress-fill'),
  
  // Form Cards
  formCardContainer: document.getElementById('form-card-container'),
  formTitleText: document.getElementById('form-title-text'),
  transactionForm: document.getElementById('transaction-form'),
  editTransactionId: document.getElementById('edit-transaction-id'),
  transactionTitle: document.getElementById('transaction-title'),
  transactionAmount: document.getElementById('transaction-amount'),
  transactionType: document.getElementById('transaction-type'),
  transactionCategory: document.getElementById('transaction-category'),
  transactionDate: document.getElementById('transaction-date'),
  transactionNotes: document.getElementById('transaction-notes'),
  formCurrencySymbol: document.getElementById('form-currency-symbol'),
  cancelEditBtn: document.getElementById('cancel-edit-btn'),
  submitBtnText: document.querySelector('#submit-transaction-btn span'),
  
  // Form Validation Error containers
  titleError: document.getElementById('title-error'),
  amountError: document.getElementById('amount-error'),
  dateError: document.getElementById('date-error'),
  
  // Budget Widget
  budgetGoalContainer: document.getElementById('budget-goal-container'),
  budgetLimitInput: document.getElementById('budget-limit-input'),
  setBudgetBtn: document.getElementById('set-budget-btn'),
  budgetCircleFill: document.getElementById('budget-circle-fill'),
  budgetCirclePercent: document.getElementById('budget-circle-percent'),
  budgetLimitDisplay: document.getElementById('budget-limit-display'),
  budgetLimitDifference: document.getElementById('budget-limit-difference'),
  budgetCurrencySymbol: document.getElementById('budget-currency-symbol'),
  
  // Insights
  insightsContainer: document.getElementById('insights-container'),
  
  // Ledger and Filters
  ledgerList: document.getElementById('ledger-list'),
  ledgerCount: document.getElementById('ledger-count'),
  ledgerEmptyState: document.getElementById('ledger-empty-state'),
  ledgerSearchInput: document.getElementById('ledger-search-input'),
  toggleAdvancedFilters: document.getElementById('toggle-advanced-filters'),
  activeFiltersBadge: document.getElementById('active-filters-badge'),
  advancedFiltersPanel: document.getElementById('advanced-filters-panel'),
  quickTypeBtns: document.querySelectorAll('.type-filter-btn'),
  filterCategory: document.getElementById('filter-category'),
  filterDateStart: document.getElementById('filter-date-start'),
  filterDateEnd: document.getElementById('filter-date-end'),
  filterAmountMin: document.getElementById('filter-amount-min'),
  filterAmountMax: document.getElementById('filter-amount-max'),
  filterSortBy: document.getElementById('filter-sort-by'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  
  // Chart Tabs
  tabPie: document.getElementById('tab-pie'),
  tabBar: document.getElementById('tab-bar'),
  tabLine: document.getElementById('tab-line'),
  tabBtns: document.querySelectorAll('.analytics-tabs .tab-btn'),
  tabPanels: document.querySelectorAll('.chart-tab-panel'),
  
  // Chart overlays
  doughnutEmptyOverlay: document.getElementById('doughnut-empty-overlay'),
  barEmptyOverlay: document.getElementById('bar-empty-overlay'),
  lineEmptyOverlay: document.getElementById('line-empty-overlay'),
  
  // Toasts
  toastContainer: document.getElementById('toast-container')
};

// ==========================================================================
// 3. LocalStorage & Initialization Engine
// ==========================================================================

function initApp() {
  // Load State from LocalStorage
  const savedTransactions = localStorage.getItem('aura_transactions');
  let loadedTransactions = savedTransactions ? JSON.parse(savedTransactions) : [];
  
  // Self-healing migration: Automatically purge any old mock/demo transactions
  loadedTransactions = loadedTransactions.filter(t => !t.id.toString().startsWith('mock-'));
  state.transactions = loadedTransactions;
  localStorage.setItem('aura_transactions', JSON.stringify(loadedTransactions));

  const savedBudget = localStorage.getItem('aura_budget_limit');
  state.budgetLimit = savedBudget ? parseFloat(savedBudget) : 1500;

  const savedCurrency = localStorage.getItem('aura_currency');
  state.currencySymbol = savedCurrency ? savedCurrency : '$';

  const savedTheme = localStorage.getItem('aura_theme');
  state.theme = savedTheme ? savedTheme : 'dark';

  // Synchronize Interface State
  dom.currencySelector.value = state.currencySymbol;
  dom.html.setAttribute('data-theme', state.theme);
  
  // Update Currency Labels
  updateCurrencyLabels();
  
  // Set Current Date in Date Picker & Header
  setCurrentDates();
  
  // Render Dynamic Select elements
  populateFormCategories();
  populateFilterCategories();
  
  // Register Global Event Handlers
  registerEventListeners();
  
  // Update App Metrics, Charts, Lists & Advice
  updateAppUI();
  
  // Initialize Chart Canvases
  initCharts();
}

/**
 * Loads mock data for a beautiful first time layout look
 */
function getMockData() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  
  return [
    {
      id: 'mock-1',
      title: 'Bi-Weekly Paycheck',
      amount: 3200.00,
      type: 'income',
      category: 'salary',
      date: `${currentYear}-${currentMonth}-01`,
      notes: 'AuraTech Corp Direct Deposit'
    },
    {
      id: 'mock-2',
      title: 'Luxury Apartment Rent',
      amount: 1100.00,
      type: 'expense',
      category: 'bills',
      date: `${currentYear}-${currentMonth}-02`,
      notes: 'Metro Residences'
    },
    {
      id: 'mock-3',
      title: 'Freelance UI/UX Designing',
      amount: 850.00,
      type: 'income',
      category: 'freelance',
      date: `${currentYear}-${currentMonth}-08`,
      notes: 'Fintech mobile app screens v2'
    },
    {
      id: 'mock-4',
      title: 'Weekly Groceries & Organic Produce',
      amount: 145.50,
      type: 'expense',
      category: 'food',
      date: `${currentYear}-${currentMonth}-10`,
      notes: 'Whole Foods Market'
    },
    {
      id: 'mock-5',
      title: 'Premium Gym & Health Club Membership',
      amount: 85.00,
      type: 'expense',
      category: 'health',
      date: `${currentYear}-${currentMonth}-12`,
      notes: 'AuraFitness Center'
    },
    {
      id: 'mock-6',
      title: 'Designer Leather Jacket',
      amount: 240.00,
      type: 'expense',
      category: 'shopping',
      date: `${currentYear}-${currentMonth}-15`,
      notes: 'Nordstrom purchase'
    },
    {
      id: 'mock-7',
      title: 'Flight Ticket - Weekend Trip',
      amount: 180.00,
      type: 'expense',
      category: 'travel',
      date: `${currentYear}-${currentMonth}-18`,
      notes: 'Delta Airlines'
    }
  ];
}

function updateCurrencyLabels() {
  const currentSymbol = state.currencySymbol;
  dom.formCurrencySymbol.textContent = currentSymbol;
  dom.budgetCurrencySymbol.textContent = currentSymbol;
}

function setCurrentDates() {
  const now = new Date();
  
  // Update header text date
  const options = { weekday: 'long', month: 'short', day: 'numeric' };
  dom.currentDateText.textContent = now.toLocaleDateString('en-US', options);
  
  // Set default form date picker to today
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  dom.transactionDate.value = `${year}-${month}-${day}`;
}

// ==========================================================================
// 4. Form Category Populating Mechanics
// ==========================================================================

function populateFormCategories() {
  const type = dom.transactionType.value;
  const list = CATEGORIES[type] || [];
  
  dom.transactionCategory.innerHTML = list
    .map(cat => `<option value="${cat.value}">${cat.label}</option>`)
    .join('');
}

function populateFilterCategories() {
  const expenseCats = CATEGORIES.expense.map(c => `<option value="expense-${c.value}">Expense: ${c.label}</option>`).join('');
  const incomeCats = CATEGORIES.income.map(c => `<option value="income-${c.value}">Income: ${c.label}</option>`).join('');
  
  dom.filterCategory.innerHTML = `
    <option value="all">All Categories</option>
    <optgroup label="Expense Categories">
      ${expenseCats}
    </optgroup>
    <optgroup label="Income Categories">
      ${incomeCats}
    </optgroup>
  `;
}

// ==========================================================================
// 5. Toast Notifications Engine
// ==========================================================================

function showToast(title, desc, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let iconName = 'check-circle';
  if (type === 'warning') iconName = 'alert-triangle';
  if (type === 'danger') iconName = 'x-circle';
  
  toast.innerHTML = `
    <div class="toast-icon">
      <i data-lucide="${iconName}"></i>
    </div>
    <div class="toast-content">
      <h4 class="toast-title">${title}</h4>
      <p class="toast-desc">${desc}</p>
    </div>
    <button class="toast-close" aria-label="Close Notification">
      <i data-lucide="x"></i>
    </button>
    <div class="toast-progress"></div>
  `;
  
  dom.toastContainer.appendChild(toast);
  lucide.createIcons({ attrs: { class: 'toast-lucide' } });
  
  // Slide In
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  // Close handler
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => {
    removeToast(toast);
  });
  
  // Auto-Dismiss after 4s
  const autoTimer = setTimeout(() => {
    removeToast(toast);
  }, 4000);
  
  // Animate progress bar timer
  const progressBar = toast.querySelector('.toast-progress');
  progressBar.style.transition = 'width 4000ms linear';
  setTimeout(() => {
    progressBar.style.width = '0%';
  }, 10);
}

function removeToast(toast) {
  toast.classList.remove('show');
  toast.addEventListener('transitionend', () => {
    toast.remove();
  });
}

// ==========================================================================
// 6. State Modification & Storage Sync (CRUD)
// ==========================================================================

function saveState() {
  localStorage.setItem('aura_transactions', JSON.stringify(state.transactions));
  localStorage.setItem('aura_budget_limit', state.budgetLimit.toString());
  localStorage.setItem('aura_currency', state.currencySymbol);
  localStorage.setItem('aura_theme', state.theme);
}

function addTransaction(data) {
  const newTx = {
    id: 'tx-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
    ...data
  };
  state.transactions.unshift(newTx);
  saveState();
  updateAppUI();
  
  // Trigger success Toast
  const formattedVal = formatCurrency(newTx.amount);
  showToast('Transaction Saved', `"${newTx.title}" of ${formattedVal} has been recorded.`, 'success');
}

function updateTransaction(id, data) {
  const index = state.transactions.findIndex(t => t.id === id);
  if (index !== -1) {
    state.transactions[index] = { id, ...data };
    saveState();
    updateAppUI();
    showToast('Transaction Updated', 'Changes were successfully saved to your history.', 'success');
  }
}

function deleteTransaction(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveState();
  updateAppUI();
  
  showToast('Transaction Removed', `"${tx.title}" deleted from records.`, 'danger');
}

// ==========================================================================
// 7. Math & Metrics Calculations Engine
// ==========================================================================

function formatCurrency(amount) {
  return `${state.currencySymbol}${parseFloat(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function updateAppUI() {
  // 1. Calculate General Totals
  let income = 0;
  let expenses = 0;
  
  state.transactions.forEach(t => {
    if (t.type === 'income') {
      income += parseFloat(t.amount);
    } else {
      expenses += parseFloat(t.amount);
    }
  });
  
  const balance = income - expenses;
  
  // 2. Render Cards Values
  dom.totalBalance.textContent = formatCurrency(balance);
  dom.totalIncome.textContent = formatCurrency(income);
  dom.totalExpenses.textContent = formatCurrency(expenses);
  
  // Balance status class additions
  if (balance < 0) {
    dom.totalBalance.classList.add('text-danger');
    dom.balanceTrend.className = 'trend-indicator dynamic-negative';
    dom.balanceTrend.innerHTML = `<i data-lucide="trending-down"></i><span>Overdraft Risk</span>`;
  } else if (balance > 0) {
    dom.totalBalance.classList.remove('text-danger');
    dom.balanceTrend.className = 'trend-indicator dynamic-positive';
    dom.balanceTrend.innerHTML = `<i data-lucide="trending-up"></i><span>Capital Surplus</span>`;
  } else {
    dom.totalBalance.classList.remove('text-danger');
    dom.balanceTrend.className = 'trend-indicator neutral';
    dom.balanceTrend.innerHTML = `<i data-lucide="minus"></i><span>Break-even State</span>`;
  }
  
  // Income evaluated trend percentage comparison
  if (income > 0) {
    const incRatio = Math.round((income / (income + expenses || 1)) * 100);
    dom.incomePercentageVal.textContent = `${incRatio}% ratio`;
    dom.totalIncome.parentElement.nextElementSibling.style.opacity = '1';
  } else {
    dom.incomePercentageVal.textContent = `0% ratio`;
  }
  
  // 3. Savings Rate Logic
  let rate = 0;
  if (income > 0) {
    rate = Math.round((balance / income) * 100);
  }
  
  // Cap savings display to non-negative bounds unless overdrafted
  const displayRate = rate < 0 ? 0 : rate;
  dom.savingsRate.textContent = `${displayRate}%`;
  dom.savingsProgressFill.style.width = `${Math.min(100, Math.max(0, displayRate))}%`;
  
  if (rate >= 40) {
    dom.savingsProgressFill.style.background = 'rgb(var(--success-emerald))';
    dom.savingsRate.className = 'metric-value text-success';
  } else if (rate >= 20) {
    dom.savingsProgressFill.style.background = 'rgb(var(--teal-savings))';
    dom.savingsRate.className = 'metric-value';
  } else {
    dom.savingsProgressFill.style.background = 'rgb(var(--warning-amber))';
    dom.savingsRate.className = 'metric-value text-warning';
  }
  
  // 4. Budget cap status computations
  const budget = state.budgetLimit;
  if (budget > 0) {
    dom.budgetLimitDisplay.textContent = formatCurrency(budget);
    const usagePercent = Math.round((expenses / budget) * 100);
    
    // Fill slider bars
    dom.budgetProgressPercent.textContent = `${usagePercent}%`;
    dom.budgetProgressFill.style.width = `${Math.min(100, usagePercent)}%`;
    
    // Budget Circle SVG progress calculations
    // stroke-dasharray = 2 * PI * r (r=50 -> 314.16)
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    dom.budgetCircleFill.style.strokeDasharray = circumference;
    
    const offset = circumference - (Math.min(100, usagePercent) / 100) * circumference;
    dom.budgetCircleFill.style.strokeDashoffset = offset;
    dom.budgetCirclePercent.textContent = `${usagePercent}%`;
    
    // Alerts states configurations
    if (expenses > budget) {
      dom.budgetProgressFill.classList.add('limit-warning');
      dom.budgetGoalContainer.classList.add('alarm-warning');
      
      const diff = expenses - budget;
      dom.budgetLimitDifference.innerHTML = `<span class="text-danger">Exceeded budget limit by ${formatCurrency(diff)}!</span>`;
      
      // Prevent rapid re-firing of alarms
      if (!state.budgetExceededAlarmFired) {
        showToast('Budget Threshold Exceeded!', `You have exceeded your monthly limit of ${formatCurrency(budget)}!`, 'danger');
        state.budgetExceededAlarmFired = true;
      }
    } else {
      dom.budgetProgressFill.classList.remove('limit-warning');
      dom.budgetGoalContainer.classList.remove('alarm-warning');
      
      const remaining = budget - expenses;
      dom.budgetLimitDifference.innerHTML = `Remaining limit allowance: <strong>${formatCurrency(remaining)}</strong>`;
      state.budgetExceededAlarmFired = false;
    }
  } else {
    dom.budgetLimitDisplay.textContent = 'Limit Not Configured';
    dom.budgetProgressPercent.textContent = '0%';
    dom.budgetProgressFill.style.width = '0%';
    
    dom.budgetCircleFill.style.strokeDashoffset = 314.16;
    dom.budgetCirclePercent.textContent = '0%';
    dom.budgetLimitDifference.textContent = 'Update limit above to restrict monthly expenses.';
    dom.budgetGoalContainer.classList.remove('alarm-warning');
  }
  
  // 5. Ledger Listing rendering
  renderLedger();
  
  // 6. Dynamically update Insights Cards
  generateFinancialInsights(income, expenses, balance, rate);
  
  // 7. Refresh Chart Canvases
  updateCharts();
  
  // Lucide rendering updates
  lucide.createIcons();
}

// ==========================================================================
// 8. Advanced Ledger Render Pipeline (Search, Sort, Multi Filters)
// ==========================================================================

function getFilteredTransactions() {
  let filtered = [...state.transactions];
  
  // Search filter
  const searchVal = state.filters.search.trim().toLowerCase();
  if (searchVal) {
    filtered = filtered.filter(t => 
      t.title.toLowerCase().includes(searchVal) || 
      (t.notes && t.notes.toLowerCase().includes(searchVal)) || 
      t.category.toLowerCase().includes(searchVal)
    );
  }
  
  // Type filter
  if (state.filters.type !== 'all') {
    filtered = filtered.filter(t => t.type === state.filters.type);
  }
  
  // Category filter
  if (state.filters.category !== 'all') {
    if (state.filters.category.startsWith('expense-')) {
      const catVal = state.filters.category.replace('expense-', '');
      filtered = filtered.filter(t => t.type === 'expense' && t.category === catVal);
    } else if (state.filters.category.startsWith('income-')) {
      const catVal = state.filters.category.replace('income-', '');
      filtered = filtered.filter(t => t.type === 'income' && t.category === catVal);
    }
  }
  
  // Date filter ranges
  if (state.filters.dateStart) {
    filtered = filtered.filter(t => t.date >= state.filters.dateStart);
  }
  if (state.filters.dateEnd) {
    filtered = filtered.filter(t => t.date <= state.filters.dateEnd);
  }
  
  // Amount filter ranges
  if (state.filters.amountMin !== '') {
    filtered = filtered.filter(t => parseFloat(t.amount) >= parseFloat(state.filters.amountMin));
  }
  if (state.filters.amountMax !== '') {
    filtered = filtered.filter(t => parseFloat(t.amount) <= parseFloat(state.filters.amountMax));
  }
  
  // Multi-column sorting
  filtered.sort((a, b) => {
    switch (state.filters.sortBy) {
      case 'date-desc':
        return new Date(b.date) - new Date(a.date) || b.id.localeCompare(a.id);
      case 'date-asc':
        return new Date(a.date) - new Date(b.date) || a.id.localeCompare(b.id);
      case 'amount-desc':
        return parseFloat(b.amount) - parseFloat(a.amount);
      case 'amount-asc':
        return parseFloat(a.amount) - parseFloat(b.amount);
      default:
        return 0;
    }
  });
  
  return filtered;
}

function renderLedger() {
  const filtered = getFilteredTransactions();
  
  // Update badge count
  dom.ledgerCount.textContent = `${filtered.length} Transaction${filtered.length !== 1 ? 's' : ''}`;
  
  // Empty State Logic
  if (filtered.length === 0) {
    dom.ledgerList.innerHTML = '';
    dom.ledgerEmptyState.classList.remove('hide');
    
    // Adjust subtitle warning if user search/filters are active
    const activeFilters = countActiveFilters();
    if (activeFilters > 0) {
      document.getElementById('empty-state-subtitle').textContent = 'Your current search parameters did not yield ledger entries. Reset filters to view all records.';
    } else {
      document.getElementById('empty-state-subtitle').textContent = 'Begin recording income & expenses in the dashboard form to list transactions!';
    }
    return;
  }
  
  dom.ledgerEmptyState.classList.add('hide');
  
  dom.ledgerList.innerHTML = filtered.map(tx => {
    // Find category details for matching icons
    const catList = CATEGORIES[tx.type] || [];
    const catItem = catList.find(c => c.value === tx.category) || { label: tx.category, icon: 'help-circle' };
    
    // Formatting date
    const dateObj = new Date(tx.date + 'T00:00:00');
    const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    const prefix = tx.type === 'income' ? '+' : '-';
    
    return `
      <div class="ledger-item ${tx.type}" data-id="${tx.id}" id="ledger-item-${tx.id}">
        <div class="ledger-item-left">
          <div class="ledger-item-icon-box">
            <i data-lucide="${catItem.icon}"></i>
          </div>
          <div class="ledger-item-details">
            <h4 class="ledger-item-title" title="${escapeHtml(tx.title)}">${escapeHtml(tx.title)}</h4>
            <div class="ledger-item-meta">
              <span class="ledger-item-category">${catItem.label}</span>
              <span class="meta-dot"></span>
              <span class="ledger-item-date">${formattedDate}</span>
              ${tx.notes ? `<span class="meta-dot"></span><span class="ledger-item-notes" title="${escapeHtml(tx.notes)}">${escapeHtml(tx.notes)}</span>` : ''}
            </div>
          </div>
        </div>
        
        <div class="ledger-item-right">
          <div class="ledger-item-amount-box">
            <div class="ledger-item-amount">${prefix}${formatCurrency(tx.amount)}</div>
            <span class="ledger-item-type-tag">${tx.type}</span>
          </div>
          <div class="ledger-item-actions">
            <button class="action-btn edit-btn" title="Edit entry" onclick="handleEditBtnClick('${tx.id}')">
              <i data-lucide="edit-3"></i>
            </button>
            <button class="action-btn delete-btn" title="Delete entry" onclick="handleDeleteBtnClick('${tx.id}')">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function countActiveFilters() {
  let count = 0;
  if (state.filters.search) count++;
  if (state.filters.type !== 'all') count++;
  if (state.filters.category !== 'all') count++;
  if (state.filters.dateStart) count++;
  if (state.filters.dateEnd) count++;
  if (state.filters.amountMin !== '') count++;
  if (state.filters.amountMax !== '') count++;
  return count;
}

function updateActiveFiltersBadge() {
  const count = countActiveFilters();
  if (count > 0) {
    dom.activeFiltersBadge.textContent = count;
    dom.activeFiltersBadge.classList.remove('hide');
  } else {
    dom.activeFiltersBadge.classList.add('hide');
  }
}

// Helper to escape HTML tags to prevent XSS
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// ==========================================================================
// 9. Smart AI Financial Insights Engine
// ==========================================================================

function generateFinancialInsights(income, expenses, balance, savingsRate) {
  dom.insightsContainer.innerHTML = '';
  
  if (state.transactions.length === 0) {
    dom.insightsContainer.innerHTML = `
      <div class="empty-state-small">
        <p>Dashboard insights are generated automatically when transaction ledger items are logged.</p>
      </div>
    `;
    return;
  }
  
  const insights = [];
  
  // Insight 1: Net balance savings advisory
  if (savingsRate >= 40) {
    insights.push({
      type: 'positive',
      icon: 'sparkles',
      text: `Excellent Wealth Accumulation! Your savings rate is a robust <strong>${savingsRate}%</strong>. You are accumulating capital well above standard limits.`
    });
  } else if (savingsRate >= 20) {
    insights.push({
      type: 'info',
      icon: 'trending-up',
      text: `Healthy Capital Accrual: Saving <strong>${savingsRate}%</strong> of net earnings matches modern 50/30/20 budgeting advice. Keep it up!`
    });
  } else if (savingsRate > 0) {
    insights.push({
      type: 'warning',
      icon: 'alert-circle',
      text: `Slim Accumulation Margins: Saving only <strong>${savingsRate}%</strong> indicates limited security reserves. Try restricting optional shopping spending.`
    });
  } else if (income > 0 && balance < 0) {
    insights.push({
      type: 'negative',
      icon: 'zap',
      text: `Capital Drainage Warning! Total expenses exceeded gross income by <strong>${formatCurrency(Math.abs(balance))}</strong>. Consider immediate spending reductions.`
    });
  }
  
  // Insight 2: Category ratio warnings
  const categoryTotals = {};
  state.transactions.forEach(t => {
    if (t.type === 'expense') {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + parseFloat(t.amount);
    }
  });
  
  let largestCat = null;
  let largestAmt = 0;
  
  for (const cat in categoryTotals) {
    if (categoryTotals[cat] > largestAmt) {
      largestAmt = categoryTotals[cat];
      largestCat = cat;
    }
  }
  
  if (largestCat && expenses > 0) {
    const ratio = Math.round((largestAmt / expenses) * 100);
    const catLabel = (CATEGORIES.expense.find(c => c.value === largestCat) || {}).label || largestCat;
    
    if (ratio >= 35) {
      insights.push({
        type: 'warning',
        icon: 'trending-down',
        text: `Expenditure Congestion: <strong>${catLabel}</strong> occupies <strong>${ratio}%</strong> of all expenses (${formatCurrency(largestAmt)}). Try splitting budget categories.`
      });
    } else {
      insights.push({
        type: 'info',
        icon: 'bar-chart',
        text: `Top Expenditure Sector: Most expenses flowed to <strong>${catLabel}</strong> (${ratio}% of all monthly bills logged).`
      });
    }
  }
  
  // Insight 3: Budget caps alerts
  if (state.budgetLimit > 0 && expenses > 0) {
    const usage = Math.round((expenses / state.budgetLimit) * 100);
    if (usage >= 100) {
      insights.push({
        type: 'negative',
        icon: 'alert-triangle',
        text: `Deficit Breach: Expenditures broke your <strong>${formatCurrency(state.budgetLimit)}</strong> cap limits. Strict spending freezes are advised.`
      });
    } else if (usage >= 80) {
      insights.push({
        type: 'warning',
        icon: 'bell',
        text: `Exhaustion Warning: <strong>${usage}%</strong> of your monthly financial budget limits are exhausted. You have ${formatCurrency(state.budgetLimit - expenses)} remaining.`
      });
    }
  }
  
  // Render insights list
  dom.insightsContainer.innerHTML = insights.map(ins => `
    <div class="insight-item ${ins.type}">
      <i data-lucide="${ins.icon}"></i>
      <p>${ins.text}</p>
    </div>
  `).join('');
}

// ==========================================================================
// 10. Chart.js Charting Engine & Tab Switching
// ==========================================================================

function initCharts() {
  const ctxDoughnut = document.getElementById('expenseDoughnutChart').getContext('2d');
  const ctxBar = document.getElementById('incomeExpenseBarChart').getContext('2d');
  const ctxLine = document.getElementById('balanceLineChart').getContext('2d');
  
  // Shared font setups
  Chart.defaults.font.family = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif";
  Chart.defaults.color = getThemeColor('--text-secondary');
  Chart.defaults.font.weight = 600;
  
  // 1. Doughnut Chart configuration (Expense category breakdown)
  charts.doughnut = new Chart(ctxDoughnut, {
    type: 'doughnut',
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: [
          'rgba(99, 102, 241, 0.75)',  // Indigo
          'rgba(139, 92, 246, 0.75)',  // Violet
          'rgba(244, 63, 94, 0.75)',   // Rose
          'rgba(16, 185, 129, 0.75)',  // Emerald
          'rgba(245, 158, 11, 0.75)',  // Amber
          'rgba(14, 165, 233, 0.75)',  // Sky
          'rgba(20, 184, 166, 0.75)',  // Teal
          'rgba(100, 116, 139, 0.75)'  // Slate (Other)
        ],
        borderWidth: 2,
        borderColor: getThemeColor('--bg-card'),
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            boxWidth: 12,
            padding: 15,
            font: { size: 11 }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const val = context.raw;
              return ` ${context.label}: ${state.currencySymbol}${parseFloat(val).toFixed(2)}`;
            }
          }
        }
      },
      cutout: '65%'
    }
  });
  
  // 2. Bar Chart configuration (Income vs Expense month comparison)
  charts.bar = new Chart(ctxBar, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Total Income',
          data: [],
          backgroundColor: 'rgba(16, 185, 129, 0.85)',
          borderRadius: 6
        },
        {
          label: 'Total Expenses',
          data: [],
          backgroundColor: 'rgba(99, 102, 241, 0.85)',
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          grid: { color: getThemeColor('--border-color') },
          ticks: {
            callback: function(val) {
              return state.currencySymbol + val;
            }
          }
        },
        x: {
          grid: { display: false }
        }
      },
      plugins: {
        legend: {
          position: 'top',
          labels: { boxWidth: 12 }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` ${context.dataset.label}: ${state.currencySymbol}${parseFloat(context.raw).toFixed(2)}`;
            }
          }
        }
      }
    }
  });
  
  // 3. Line Chart configuration (Balance progression over time)
  charts.line = new Chart(ctxLine, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Net Balance',
        data: [],
        borderColor: 'rgba(99, 102, 241, 1)',
        backgroundColor: 'rgba(99, 102, 241, 0.08)',
        borderWidth: 3,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: 'rgba(139, 92, 246, 1)',
        pointBorderColor: '#fff',
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          grid: { color: getThemeColor('--border-color') },
          ticks: {
            callback: function(val) {
              return state.currencySymbol + val;
            }
          }
        },
        x: {
          grid: { display: false }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` Balance: ${state.currencySymbol}${parseFloat(context.raw).toFixed(2)}`;
            }
          }
        }
      }
    }
  });
}

function getThemeColor(variable) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
}

function updateCharts() {
  if (!charts.doughnut || !charts.bar || !charts.line) return;
  
  // Update universal scales colors on theme toggle
  const labelColor = getThemeColor('--text-secondary');
  const gridColor = getThemeColor('--border-color');
  const cardColor = getThemeColor('--bg-card');
  
  [charts.bar, charts.line].forEach(c => {
    c.options.scales.y.grid.color = gridColor;
    c.options.scales.y.ticks.color = labelColor;
    c.options.scales.x.ticks.color = labelColor;
  });
  charts.doughnut.options.plugins.legend.labels.color = labelColor;
  charts.doughnut.data.datasets[0].borderColor = cardColor;
  charts.bar.options.plugins.legend.labels.color = labelColor;

  // Filtered transactions datasets to represent visual updates
  const ledgerItems = getFilteredTransactions();
  
  // ----------------------------------------------------
  // Update Doughnut (Expenses breakdown by Category)
  // ----------------------------------------------------
  const expenses = ledgerItems.filter(t => t.type === 'expense');
  
  if (expenses.length === 0) {
    dom.doughnutEmptyOverlay.classList.remove('hide');
  } else {
    dom.doughnutEmptyOverlay.classList.add('hide');
    
    // Group category sums
    const catMap = {};
    expenses.forEach(e => {
      catMap[e.category] = (catMap[e.category] || 0) + parseFloat(e.amount);
    });
    
    const labels = Object.keys(catMap).map(k => {
      const match = CATEGORIES.expense.find(c => c.value === k);
      return match ? match.label : k;
    });
    const data = Object.values(catMap);
    
    charts.doughnut.data.labels = labels;
    charts.doughnut.data.datasets[0].data = data;
    charts.doughnut.update();
  }
  
  // ----------------------------------------------------
  // Update Bar Chart (Monthly income vs expenses comparison)
  // ----------------------------------------------------
  if (ledgerItems.length === 0) {
    dom.barEmptyOverlay.classList.remove('hide');
  } else {
    dom.barEmptyOverlay.classList.add('hide');
    
    // Group totals by Month-Year keys
    const monthlyData = {};
    ledgerItems.forEach(t => {
      const d = new Date(t.date + 'T00:00:00');
      const key = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      if (!monthlyData[key]) {
        monthlyData[key] = { income: 0, expense: 0, sortKey: d.getTime() };
      }
      monthlyData[key][t.type] += parseFloat(t.amount);
    });
    
    // Sort month chronological order
    const sortedKeys = Object.keys(monthlyData).sort((a, b) => monthlyData[a].sortKey - monthlyData[b].sortKey);
    
    charts.bar.data.labels = sortedKeys;
    charts.bar.data.datasets[0].data = sortedKeys.map(k => monthlyData[k].income);
    charts.bar.data.datasets[1].data = sortedKeys.map(k => monthlyData[k].expense);
    charts.bar.update();
  }
  
  // ----------------------------------------------------
  // Update Line Chart (Cumulative balance progression over transactions)
  // ----------------------------------------------------
  if (ledgerItems.length === 0) {
    dom.lineEmptyOverlay.classList.remove('hide');
  } else {
    dom.lineEmptyOverlay.classList.add('hide');
    
    // Sort transactions oldest to newest to map growth
    const chronologicalTxs = [...ledgerItems].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let cumBalance = 0;
    const dataPoints = [];
    const labels = [];
    
    chronologicalTxs.forEach((t, i) => {
      if (t.type === 'income') {
        cumBalance += parseFloat(t.amount);
      } else {
        cumBalance -= parseFloat(t.amount);
      }
      dataPoints.push(cumBalance);
      
      const d = new Date(t.date + 'T00:00:00');
      labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ` (${i+1})`);
    });
    
    charts.line.data.labels = labels;
    charts.line.data.datasets[0].data = dataPoints;
    charts.line.update();
  }
}

// ==========================================================================
// 11. Custom CSV Exporter Engine
// ==========================================================================

function exportLedgerToCsv() {
  const records = getFilteredTransactions();
  if (records.length === 0) {
    showToast('Export Cancelled', 'No transaction logs found to export.', 'warning');
    return;
  }
  
  // Header Columns
  let csvContent = 'ID,Date,Title,Type,Category,Amount (' + state.currencySymbol + '),Notes\n';
  
  // Fill values rows
  records.forEach(tx => {
    const notesStr = tx.notes ? tx.notes.replace(/"/g, '""') : '';
    const titleStr = tx.title.replace(/"/g, '""');
    csvContent += `"${tx.id}","${tx.date}","${titleStr}","${tx.type}","${tx.category}",${parseFloat(tx.amount).toFixed(2)},"${notesStr}"\n`;
  });
  
  // Generate download virtual link anchor
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  
  const now = new Date();
  const datestr = now.toISOString().slice(0, 10);
  link.setAttribute('download', `aurafinance_ledger_${datestr}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showToast('CSV Saved', 'Ledger sheets exported successfully.', 'success');
}

// ==========================================================================
// 12. Global Events Dispatcher & UI Triggers
// ==========================================================================

function registerEventListeners() {
  // Theme Toggle click trigger
  dom.themeToggle.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    dom.html.setAttribute('data-theme', state.theme);
    saveState();
    
    // Smoothly update charts canvases styles
    updateCharts();
    showToast('Theme Mode Toggled', `Switched successfully to ${state.theme} mode UI context.`, 'info');
  });

  // Currency selection change trigger
  dom.currencySelector.addEventListener('change', (e) => {
    state.currencySymbol = e.target.value;
    updateCurrencyLabels();
    saveState();
    
    // Updates UI numbers and alerts
    updateAppUI();
    showToast('Currency Shifted', `All conversions updated to ${state.currencySymbol}.`, 'info');
  });
  
  // Dynamic Form categories trigger based on type selector selection
  dom.transactionType.addEventListener('change', () => {
    populateFormCategories();
  });
  
  // CSV Downloader trigger
  dom.exportCsvBtn.addEventListener('click', exportLedgerToCsv);
  
  // Advanced filters drawer trigger toggling
  dom.toggleAdvancedFilters.addEventListener('click', () => {
    dom.advancedFiltersPanel.classList.toggle('collapsed');
  });
  
  // LIVE Searching keyups updates
  dom.ledgerSearchInput.addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    renderLedger();
    updateCharts();
    updateActiveFiltersBadge();
  });
  
  // Type Quick filters tabs buttons triggers
  dom.quickTypeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      dom.quickTypeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      state.filters.type = btn.dataset.type;
      renderLedger();
      updateCharts();
      updateActiveFiltersBadge();
    });
  });
  
  // Dynamic category filter selector triggers
  dom.filterCategory.addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    renderLedger();
    updateCharts();
    updateActiveFiltersBadge();
  });
  
  // Date ranges filter picker triggers
  dom.filterDateStart.addEventListener('change', (e) => {
    state.filters.dateStart = e.target.value;
    renderLedger();
    updateCharts();
    updateActiveFiltersBadge();
  });
  dom.filterDateEnd.addEventListener('change', (e) => {
    state.filters.dateEnd = e.target.value;
    renderLedger();
    updateCharts();
    updateActiveFiltersBadge();
  });
  
  // Minimum and Maximum values numeric filters triggers
  dom.filterAmountMin.addEventListener('input', (e) => {
    state.filters.amountMin = e.target.value;
    renderLedger();
    updateCharts();
    updateActiveFiltersBadge();
  });
  dom.filterAmountMax.addEventListener('input', (e) => {
    state.filters.amountMax = e.target.value;
    renderLedger();
    updateCharts();
    updateActiveFiltersBadge();
  });
  
  // Sorting triggers
  dom.filterSortBy.addEventListener('change', (e) => {
    state.filters.sortBy = e.target.value;
    renderLedger();
  });
  
  // Reset filter selections btn trigger
  dom.resetFiltersBtn.addEventListener('click', () => {
    state.filters = {
      search: '',
      type: 'all',
      category: 'all',
      dateStart: '',
      dateEnd: '',
      amountMin: '',
      amountMax: '',
      sortBy: 'date-desc'
    };
    
    // UI controls resets
    dom.ledgerSearchInput.value = '';
    dom.quickTypeBtns.forEach(b => b.classList.remove('active'));
    document.querySelector('.quick-type-filters [data-type="all"]').classList.add('active');
    dom.filterCategory.value = 'all';
    dom.filterDateStart.value = '';
    dom.filterDateEnd.value = '';
    dom.filterAmountMin.value = '';
    dom.filterAmountMax.value = '';
    dom.filterSortBy.value = 'date-desc';
    
    renderLedger();
    updateCharts();
    updateActiveFiltersBadge();
    showToast('Filters Cleared', 'Displaying all history logs.', 'info');
  });
  
  // Budget caps setting trigger
  dom.setBudgetBtn.addEventListener('click', () => {
    const val = parseFloat(dom.budgetLimitInput.value);
    if (!isNaN(val) && val >= 0) {
      state.budgetLimit = val;
      dom.budgetLimitInput.value = '';
      saveState();
      updateAppUI();
      showToast('Budget Configured', `Expenditure ceilings set at ${formatCurrency(val)}.`, 'success');
    } else {
      showToast('Budget Action Refused', 'Enter a valid positive number to set ceilings.', 'warning');
    }
  });
  
  // Form submission handler
  dom.transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateForm()) {
      const data = {
        title: dom.transactionTitle.value.trim(),
        amount: parseFloat(dom.transactionAmount.value),
        type: dom.transactionType.value,
        category: dom.transactionCategory.value,
        date: dom.transactionDate.value,
        notes: dom.transactionNotes.value.trim()
      };
      
      const editId = dom.editTransactionId.value;
      if (editId) {
        updateTransaction(editId, data);
        resetFormMode();
      } else {
        addTransaction(data);
      }
      
      // Reset form variables
      dom.transactionTitle.value = '';
      dom.transactionAmount.value = '';
      dom.transactionNotes.value = '';
      setCurrentDates();
    }
  });
  
  // Cancel edit mode trigger
  dom.cancelEditBtn.addEventListener('click', resetFormMode);
  
  // Analytics charts panels tab selector click triggers
  dom.tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      dom.tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      
      const panelId = btn.getAttribute('aria-controls');
      dom.tabPanels.forEach(panel => {
        if (panel.id === panelId) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });
      
      // Re-update the active chart
      updateCharts();
    });
  });
}

// ==========================================================================
// 13. UI Validation Engine
// ==========================================================================

function validateForm() {
  let isValid = true;
  
  // 1. Title validator
  const titleVal = dom.transactionTitle.value.trim();
  if (!titleVal) {
    dom.transactionTitle.parentElement.parentElement.classList.add('has-error');
    isValid = false;
  } else {
    dom.transactionTitle.parentElement.parentElement.classList.remove('has-error');
  }
  
  // 2. Amount validator
  const amtVal = parseFloat(dom.transactionAmount.value);
  if (isNaN(amtVal) || amtVal <= 0) {
    dom.transactionAmount.parentElement.parentElement.classList.add('has-error');
    isValid = false;
  } else {
    dom.transactionAmount.parentElement.parentElement.classList.remove('has-error');
  }
  
  // 3. Date validator
  const dateVal = dom.transactionDate.value;
  if (!dateVal) {
    dom.transactionDate.parentElement.parentElement.classList.add('has-error');
    isValid = false;
  } else {
    dom.transactionDate.parentElement.parentElement.classList.remove('has-error');
  }
  
  return isValid;
}

// ==========================================================================
// 14. Edit & Cancel Mode Actions
// ==========================================================================

// Expose handlers globally so they trigger inside dynamic inline tags
window.handleEditBtnClick = function(id) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return;
  
  // Set global edit variables state
  dom.editTransactionId.value = tx.id;
  dom.transactionTitle.value = tx.title;
  dom.transactionAmount.value = tx.amount;
  dom.transactionType.value = tx.type;
  
  // Populate categories according to Type and then set active
  populateFormCategories();
  dom.transactionCategory.value = tx.category;
  
  dom.transactionDate.value = tx.date;
  dom.transactionNotes.value = tx.notes || '';
  
  // Slide UI focus to Form
  dom.formCardContainer.classList.add('editing-active');
  dom.formTitleText.innerHTML = `<i data-lucide="edit-3" class="title-icon"></i>Edit Transaction`;
  dom.submitBtnText.textContent = 'Update Transaction';
  dom.cancelEditBtn.classList.remove('hide');
  
  // Smooth scroll user viewport to form card container
  dom.formCardContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
  
  lucide.createIcons();
};

function resetFormMode() {
  dom.editTransactionId.value = '';
  dom.transactionTitle.value = '';
  dom.transactionAmount.value = '';
  dom.transactionNotes.value = '';
  setCurrentDates();
  
  // Select dynamic resets
  dom.transactionType.value = 'expense';
  populateFormCategories();
  
  dom.formCardContainer.classList.remove('editing-active');
  dom.formTitleText.innerHTML = `<i data-lucide="plus-circle" class="title-icon"></i>Add Transaction`;
  dom.submitBtnText.textContent = 'Save Transaction';
  dom.cancelEditBtn.classList.add('hide');
  
  // Clean validation visual alerts
  dom.transactionTitle.parentElement.parentElement.classList.remove('has-error');
  dom.transactionAmount.parentElement.parentElement.classList.remove('has-error');
  dom.transactionDate.parentElement.parentElement.classList.remove('has-error');
  
  lucide.createIcons();
}

window.handleDeleteBtnClick = function(id) {
  if (confirm('Are you sure you want to delete this transaction permanently from local history records?')) {
    // If deleted transaction is currently active in edit form, cancel edit
    if (dom.editTransactionId.value === id) {
      resetFormMode();
    }
    deleteTransaction(id);
  }
};

// ==========================================================================
// 15. Booting App
// ==========================================================================

window.addEventListener('DOMContentLoaded', initApp);
