import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  TRANSACTIONS: '@expensemate_mock_transactions',
  BUDGETS: '@expensemate_mock_budgets',
  GOALS: '@expensemate_mock_goals',
  RECURRING: '@expensemate_mock_recurring',
};

export const INITIAL_TRANSACTIONS = [
  {
    _id: 'tx_1',
    type: 'income',
    category: 'Salary',
    amount: 85000,
    description: 'Tech Consultant Monthly Salary',
    date: '2026-11-01T09:00:00.000Z',
    paymentMethod: 'Net Banking',
    note: 'Credited directly from client company',
  },
  {
    _id: 'tx_2',
    type: 'income',
    category: 'Freelance',
    amount: 15000,
    description: 'Mobile App Design Project',
    date: '2026-11-20T14:30:00.000Z',
    paymentMethod: 'UPI',
    note: 'Final milestone payment',
  },
  {
    _id: 'tx_3',
    type: 'expense',
    category: 'Food',
    amount: 4850,
    description: 'Weekly Organic Grocery Run',
    date: '2026-11-28T18:15:00.000Z',
    paymentMethod: 'Credit Card',
    note: 'Fresh fruits, vegetables, pantry essentials',
  },
  {
    _id: 'tx_4',
    type: 'expense',
    category: 'Shopping',
    amount: 3499,
    description: 'Mechanical Keyboard & Desk Mat',
    date: '2026-11-27T16:00:00.000Z',
    paymentMethod: 'Debit Card',
    note: 'Home office desk upgrade',
  },
  {
    _id: 'tx_5',
    type: 'expense',
    category: 'Transport',
    amount: 680,
    description: 'Uber Premier to City Center',
    date: '2026-11-26T11:20:00.000Z',
    paymentMethod: 'UPI',
    note: 'Client meeting commute',
  },
  {
    _id: 'tx_6',
    type: 'expense',
    category: 'Bills',
    amount: 1199,
    description: 'High-Speed Fiber Internet Bill',
    date: '2026-11-25T10:00:00.000Z',
    paymentMethod: 'UPI',
    note: '300 Mbps unlimited plan',
  },
  {
    _id: 'tx_7',
    type: 'expense',
    category: 'Entertainment',
    amount: 828,
    description: 'Netflix 4K & Spotify Subscriptions',
    date: '2026-11-24T08:00:00.000Z',
    paymentMethod: 'Credit Card',
    note: 'Monthly streaming bundle',
  },
  {
    _id: 'tx_8',
    type: 'expense',
    category: 'Health',
    amount: 2500,
    description: "Gold's Gym Fitness Membership",
    date: '2026-11-22T07:30:00.000Z',
    paymentMethod: 'Debit Card',
    note: 'Monthly gym and trainer access',
  },
  {
    _id: 'tx_9',
    type: 'expense',
    category: 'Food',
    amount: 3200,
    description: 'Fine Dining Weekend Dinner',
    date: '2026-11-18T20:45:00.000Z',
    paymentMethod: 'Credit Card',
    note: 'Dinner celebration with friends',
  },
  {
    _id: 'tx_10',
    type: 'expense',
    category: 'Bills',
    amount: 2150,
    description: 'Apartment Electricity & Gas Bill',
    date: '2026-11-15T12:00:00.000Z',
    paymentMethod: 'Net Banking',
    note: 'Monthly power and utility consumption',
  },
];

export const INITIAL_BUDGETS = [
  {
    _id: 'b_1',
    month: 11,
    year: 2026,
    totalBudget: 40000,
    totalSpent: 18906,
    remaining: 21094,
    percentage: 47.3,
    notes: 'November Monthly Operating Budget',
    categoryBudgets: [
      { category: 'Food', allocated: 10000, spent: 8050, remaining: 1950, percentage: 80.5, isWarning: true, isExceeded: false },
      { category: 'Shopping', allocated: 6000, spent: 3499, remaining: 2501, percentage: 58.3, isWarning: false, isExceeded: false },
      { category: 'Transport', allocated: 4000, spent: 2800, remaining: 1200, percentage: 70.0, isWarning: false, isExceeded: false },
      { category: 'Bills', allocated: 5000, spent: 3349, remaining: 1651, percentage: 67.0, isWarning: false, isExceeded: false },
      { category: 'Entertainment', allocated: 3000, spent: 2100, remaining: 900, percentage: 70.0, isWarning: false, isExceeded: false },
      { category: 'Health', allocated: 4000, spent: 2500, remaining: 1500, percentage: 62.5, isWarning: false, isExceeded: false },
    ],
  },
];

export const INITIAL_GOALS = [
  {
    _id: 'g_1',
    title: 'Emergency Reserve Fund',
    targetAmount: 150000,
    currentAmount: 105000,
    targetDate: '2026-12-31',
    description: '6 months of living expenses safely deposited in high-yield savings',
    color: '#2E7D32',
    status: 'in_progress',
  },
  {
    _id: 'g_2',
    title: 'New iPhone 16 Pro Max',
    targetAmount: 130000,
    currentAmount: 91000,
    targetDate: '2027-01-31',
    description: 'Upgrading mobile setup for mobile engineering and 4K testing',
    color: '#1565C0',
    status: 'in_progress',
  },
  {
    _id: 'g_3',
    title: 'MacBook Pro M3 Max',
    targetAmount: 200000,
    currentAmount: 140000,
    targetDate: '2027-03-31',
    description: 'Workstation for AI modeling, app development, and design',
    color: '#6A1B9A',
    status: 'in_progress',
  },
  {
    _id: 'g_4',
    title: 'Goa Coastal Vacation',
    targetAmount: 60000,
    currentAmount: 42000,
    targetDate: '2027-02-15',
    description: 'Relaxing weekend getaway resort retreat',
    color: '#00897B',
    status: 'in_progress',
  },
];

export const INITIAL_RECURRING = [
  {
    _id: 'r_1',
    type: 'income',
    category: 'Salary',
    amount: 85000,
    description: 'Tech Consultant Monthly Salary',
    frequency: 'monthly',
    startDate: '2026-01-01',
    isActive: true,
    note: 'Automated monthly direct deposit',
  },
  {
    _id: 'r_2',
    type: 'expense',
    category: 'Bills',
    amount: 18000,
    description: 'Luxury Apartment Rent',
    frequency: 'monthly',
    startDate: '2026-01-05',
    isActive: true,
    note: 'Direct transfer to landlord',
  },
  {
    _id: 'r_3',
    type: 'expense',
    category: 'Entertainment',
    amount: 649,
    description: 'Netflix 4K Ultra HD Family',
    frequency: 'monthly',
    startDate: '2026-02-10',
    isActive: true,
    note: 'Auto-debited on credit card',
  },
  {
    _id: 'r_4',
    type: 'expense',
    category: 'Entertainment',
    amount: 179,
    description: 'Spotify Premium Individual',
    frequency: 'monthly',
    startDate: '2026-02-14',
    isActive: true,
    note: 'Music streaming auto-renewal',
  },
  {
    _id: 'r_5',
    type: 'expense',
    category: 'Bills',
    amount: 999,
    description: 'Fiber Broadband High-Speed Net',
    frequency: 'monthly',
    startDate: '2026-01-20',
    isActive: true,
    note: 'Unlimited high speed Wi-Fi',
  },
  {
    _id: 'r_6',
    type: 'expense',
    category: 'Health',
    amount: 1500,
    description: "Gold's Gym Monthly Access",
    frequency: 'monthly',
    startDate: '2026-03-01',
    isActive: true,
    note: 'Gym wellness facility pass',
  },
];

// Helper to get or initialize persistent mock collections
export const getLocalCollection = async (key, initial) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    await AsyncStorage.setItem(key, JSON.stringify(initial));
    return initial;
  } catch (e) {
    return initial;
  }
};

export const setLocalCollection = async (key, data) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.log('Error saving local collection:', e);
  }
};

export const getMockSummary = async () => {
  const transactions = await getLocalCollection(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
  let totalIncome = 0;
  let totalExpenses = 0;
  transactions.forEach((t) => {
    if (t.type === 'income') totalIncome += Number(t.amount);
    else totalExpenses += Number(t.amount);
  });
  const totalBalance = totalIncome - totalExpenses;
  const monthlySavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((monthlySavings / totalIncome) * 100).toFixed(1) : '0.0';

  return {
    summary: {
      totalBalance,
      totalIncome,
      totalExpenses,
      monthlyIncome: totalIncome,
      monthlyExpenses: totalExpenses,
      monthlySavings,
      savingsRate,
      healthScore: 84,
      recentTransactions: transactions.slice(0, 5),
      budgetProgress: {
        totalBudget: 40000,
        totalSpent: totalExpenses,
        percentage: ((totalExpenses / 40000) * 100).toFixed(1),
        status: totalExpenses > 40000 ? 'exceeded' : totalExpenses >= 32000 ? 'warning' : 'normal',
      },
    },
  };
};

export const getMockAnalytics = async (year = 2026) => {
  const transactions = await getLocalCollection(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
  const categoryMap = {};
  transactions.forEach((t) => {
    if (t.type === 'expense') {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + Number(t.amount);
    }
  });

  const categoryColors = {
    Food: '#FF7043',
    Shopping: '#AB47BC',
    Transport: '#26A69A',
    Bills: '#5C6BC0',
    Entertainment: '#FFA726',
    Health: '#EF5350',
    Education: '#42A5F5',
    Other: '#78909C',
  };

  const totalExpense = Object.values(categoryMap).reduce((a, b) => a + b, 0) || 1;
  const categoryBreakdown = Object.entries(categoryMap).map(([category, amount]) => ({
    category,
    amount,
    percentage: Math.round((amount / totalExpense) * 100),
    color: categoryColors[category] || '#78909C',
  }));

  return {
    analytics: {
      year,
      monthlyIncome: [85000, 85000, 85000, 90000, 85000, 95000, 85000, 85000, 90000, 85000, 100000, 85000],
      monthlyExpense: [26500, 28000, 24500, 31000, 27500, 29000, 25000, 32000, 28500, 29500, 18906, 27000],
      monthlySavings: [58500, 57000, 60500, 59000, 57500, 66000, 60000, 53000, 61500, 55500, 81094, 58000],
      categoryBreakdown: categoryBreakdown.length > 0 ? categoryBreakdown : [
        { category: 'Food', amount: 8050, percentage: 42, color: '#FF7043' },
        { category: 'Shopping', amount: 3499, percentage: 19, color: '#AB47BC' },
        { category: 'Bills', amount: 3349, percentage: 18, color: '#5C6BC0' },
        { category: 'Health', amount: 2500, percentage: 13, color: '#EF5350' },
        { category: 'Entertainment', amount: 828, percentage: 4, color: '#FFA726' },
        { category: 'Transport', amount: 680, percentage: 4, color: '#26A69A' },
      ],
      categoryExpense: categoryBreakdown.length > 0 ? categoryBreakdown : [
        { category: 'Food', amount: 8050, percentage: 42, color: '#FF7043' },
        { category: 'Shopping', amount: 3499, percentage: 19, color: '#AB47BC' },
        { category: 'Bills', amount: 3349, percentage: 18, color: '#5C6BC0' },
        { category: 'Health', amount: 2500, percentage: 13, color: '#EF5350' },
        { category: 'Entertainment', amount: 828, percentage: 4, color: '#FFA726' },
        { category: 'Transport', amount: 680, percentage: 4, color: '#26A69A' },
      ],
      summary: {
        totalIncome: 1050000,
        totalExpenses: 327406,
        totalSavings: 722594,
      },
    },
  };
};

export const getMockSmartInsights = async () => {
  return {
    insights: {
      highestCategory: {
        category: 'Food & Dining',
        amount: 8050,
        percentage: 42,
      },
      savingsRate: 81.1,
      suggestions: [
        '🍽️ Food & Dining represents your largest spending category this month (₹8,050).',
        '📉 Excellent financial discipline: Your spending decreased by 11.9% compared to last month!',
        '💡 You have achieved an impressive 81.1% savings rate this month.',
        '⚠️ Food budget is at 80.5% allocation. Consider monitoring dining out for the remaining days.',
        '⚡ You have 6 active recurring schedules running with zero duplicate deductions.',
      ],
    },
  };
};

export const getMockComparison = async () => {
  return {
    comparison: {
      currentMonth: {
        name: 'November',
        income: 100000,
        expense: 18906,
        savings: 81094,
      },
      previousMonth: {
        name: 'October',
        income: 85000,
        expense: 29500,
        savings: 55500,
      },
      changes: {
        incomeChange: 17.6,
        expenseChange: -35.9,
        savingsChange: 46.1,
      },
    },
  };
};

export { STORAGE_KEYS };
