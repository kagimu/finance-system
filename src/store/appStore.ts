import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Account, Transaction, Category, RecurringTransaction, Insight, OnboardingData, IncomeStream, Goal, Budget } from '../types';

interface AppState {
  // Onboarding
  hasCompletedOnboarding: boolean;
  onboardingData: Partial<OnboardingData>;
  setOnboardingData: (data: Partial<OnboardingData>) => void;
  completeOnboarding: () => void;

  // Income Streams
  incomeStreams: IncomeStream[];
  addIncomeStream: (stream: Omit<IncomeStream, 'id'>) => void;
  updateIncomeStream: (id: string, updates: Partial<IncomeStream>) => void;
  deleteIncomeStream: (id: string) => void;

  // Goals
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  checkGoalViolation: (amount: number, categoryId?: string) => Goal | null;
  processAutomatedContributions: () => void;
  updateGoalMilestone: (goalId: string, milestoneId: string, isCompleted: boolean) => void;
  getGoalProgress: (goalId: string) => { percentage: number; completedMilestones: number; totalMilestones: number; daysRemaining?: number };

  // Budgets
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, 'id' | 'userId' | 'createdAt'>) => void;
  updateBudget: (id: string, updates: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;
  getCategorySpentInPeriod: (categoryId: string, period: 'weekly' | 'monthly' | 'yearly', startDate?: string) => number;
  getBudgetProgress: (budgetId: string) => { spent: number; budget: number; percentage: number; remaining: number };
  checkBudgetAlerts: () => Insight[];

  // Accounts
  accounts: Account[];
  addAccount: (account: Omit<Account, 'id' | 'userId' | 'createdAt'>) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Categories
  categories: Category[];
  addCategory: (category: Omit<Category, 'id'>) => void;

  // Recurring Transactions
  recurringTransactions: RecurringTransaction[];
  addRecurringTransaction: (transaction: Omit<RecurringTransaction, 'id' | 'userId' | 'createdAt'>) => void;
  toggleRecurringTransaction: (id: string) => void;

  // Insights
  insights: Insight[];
  dismissInsight: (id: string) => void;
  generateInsights: () => void;

  // Calculations
  getTotalBalance: () => number;
  getSafeToSpend: () => number;
  getTodaySpending: () => number;
  getDailyBudget: () => number;
  getYesterdaySpending: () => number;
  getRecentTransactions: (limit?: number) => Transaction[];
}

const defaultCategories: Category[] = [
  { id: '1', name: 'Food', color: '#F97316', icon: '🍕', isDefault: true },
  { id: '2', name: 'Transport', color: '#3B82F6', icon: '🚗', isDefault: true },
  { id: '3', name: 'Rent', color: '#8B5CF6', icon: '🏠', isDefault: true },
  { id: '4', name: 'Utilities', color: '#10B981', icon: '⚡', isDefault: true },
  { id: '5', name: 'Entertainment', color: '#EC4899', icon: '🎬', isDefault: true },
  { id: '6', name: 'Health', color: '#EF4444', icon: '🏥', isDefault: true },
  { id: '7', name: 'Savings', color: '#14B8A6', icon: '💰', isDefault: true },
  { id: '8', name: 'Salary', color: '#059669', icon: '💼', isDefault: true },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
  // Onboarding
  hasCompletedOnboarding: false,
  onboardingData: {},

  // Income Streams
  incomeStreams: [],

  // Goals
  goals: [],

  // Budgets
  budgets: [],

  setOnboardingData: (data) => {
    set(state => ({
      onboardingData: { ...state.onboardingData, ...data }
    }));
  },

  completeOnboarding: () => {
    const { onboardingData } = get();
    const accounts: Account[] = (onboardingData.accounts || []).map((acc, index) => ({
      ...acc,
      id: `account_${index + 1}`,
      userId: '1',
      isActive: true,
      createdAt: new Date().toISOString()
    }));

    const incomeStreams: IncomeStream[] = (onboardingData.incomeStreams || []).map((stream, index) => ({
      ...stream,
      id: `income_${index + 1}`,
      isActive: true
    }));

    // Create default goals based on common needs
    const defaultGoals: Goal[] = [
      {
        id: 'goal_emergency',
        name: 'Emergency Fund',
        targetAmount: 500000, // UGX
        currentAmount: 0,
        category: 'emergency_fund',
        isProtected: true,
        priority: 'high',
        milestones: [
          { id: 'milestone_1', name: 'Initial Savings', targetAmount: 100000, isCompleted: false },
          { id: 'milestone_2', name: 'Halfway Point', targetAmount: 250000, isCompleted: false },
          { id: 'milestone_3', name: 'Goal Complete', targetAmount: 500000, isCompleted: false }
        ],
        createdAt: new Date().toISOString()
      },
      {
        id: 'goal_rent',
        name: 'Monthly Rent Fund',
        targetAmount: 300000, // UGX
        currentAmount: 0,
        category: 'other',
        isProtected: true,
        priority: 'high',
        milestones: [],
        createdAt: new Date().toISOString()
      }
    ];

    set({
      hasCompletedOnboarding: true,
      accounts,
      incomeStreams,
      goals: defaultGoals,
      onboardingData: {}
    });
  },

  // Income Streams
  addIncomeStream: (stream) => {
    const newStream: IncomeStream = {
      ...stream,
      id: `income_${Date.now()}`
    };
    set(state => ({ incomeStreams: [...state.incomeStreams, newStream] }));
  },

  updateIncomeStream: (id, updates) => {
    set(state => ({
      incomeStreams: state.incomeStreams.map(stream =>
        stream.id === id ? { ...stream, ...updates } : stream
      )
    }));
  },

  deleteIncomeStream: (id) => {
    set(state => ({
      incomeStreams: state.incomeStreams.filter(stream => stream.id !== id)
    }));
  },

  // Goals
  addGoal: (goal) => {
    const newGoal: Goal = {
      ...goal,
      id: `goal_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    set(state => ({ goals: [...state.goals, newGoal] }));
  },

  updateGoal: (id, updates) => {
    set(state => ({
      goals: state.goals.map(goal =>
        goal.id === id ? { ...goal, ...updates } : goal
      )
    }));
  },

  deleteGoal: (id) => {
    set(state => ({
      goals: state.goals.filter(goal => goal.id !== id)
    }));
  },

  checkGoalViolation: (amount, categoryId) => {
    const { goals, getTotalBalance } = get();
    const currentBalance = getTotalBalance();

    // Check protected goals that would be violated by this expense
    const protectedGoals = goals.filter(goal => goal.isProtected);

    for (const goal of protectedGoals) {
      // If goal is tied to a specific category, only check for that category
      if (goal.categoryId && categoryId && goal.categoryId !== categoryId) {
        continue;
      }

      // Check if this expense would deplete the goal's current amount
      if (currentBalance - amount < goal.currentAmount) {
        return goal;
      }
    }

    return null;
  },

  processAutomatedContributions: () => {
    const { goals, accounts, addTransaction, updateGoal } = get();
    const now = new Date();

    goals.forEach(goal => {
      if (goal.automatedContribution?.isEnabled) {
        const nextDate = new Date(goal.automatedContribution.nextContributionDate);
        if (now >= nextDate) {
          const sourceAccount = accounts.find(acc => acc.id === goal.automatedContribution!.sourceAccountId);
          if (sourceAccount && sourceAccount.balance >= goal.automatedContribution.amount) {
            // Create automated contribution transaction
            addTransaction({
              amount: goal.automatedContribution.amount,
              type: 'transfer',
              accountId: goal.automatedContribution.sourceAccountId,
              toAccountId: 'goal_' + goal.id, // Virtual goal account
              description: `Automated contribution to ${goal.name}`,
              date: now.toISOString(),
              categoryId: '7', // Savings category
              isRecurring: true
            });

            // Update goal current amount
            updateGoal(goal.id, {
              currentAmount: goal.currentAmount + goal.automatedContribution.amount
            });

            // Calculate next contribution date
            const nextContributionDate = new Date(nextDate);
            if (goal.automatedContribution.frequency === 'weekly') {
              nextContributionDate.setDate(nextContributionDate.getDate() + 7);
            } else if (goal.automatedContribution.frequency === 'bi-weekly') {
              nextContributionDate.setDate(nextContributionDate.getDate() + 14);
            } else if (goal.automatedContribution.frequency === 'monthly') {
              nextContributionDate.setMonth(nextContributionDate.getMonth() + 1);
            }

            updateGoal(goal.id, {
              automatedContribution: {
                ...goal.automatedContribution,
                nextContributionDate: nextContributionDate.toISOString()
              }
            });
          }
        }
      }
    });
  },

  updateGoalMilestone: (goalId, milestoneId, isCompleted) => {
    set(state => ({
      goals: state.goals.map(goal =>
        goal.id === goalId
          ? {
              ...goal,
              milestones: goal.milestones.map(milestone =>
                milestone.id === milestoneId
                  ? {
                      ...milestone,
                      isCompleted,
                      completedAt: isCompleted ? new Date().toISOString() : undefined
                    }
                  : milestone
              )
            }
          : goal
      )
    }));
  },

  getGoalProgress: (goalId) => {
    const { goals } = get();
    const goal = goals.find(g => g.id === goalId);

    if (!goal) {
      return { percentage: 0, completedMilestones: 0, totalMilestones: 0 };
    }

    const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
    const completedMilestones = goal.milestones.filter(m => m.isCompleted).length;
    const totalMilestones = goal.milestones.length;

    let daysRemaining: number | undefined;
    if (goal.deadline) {
      const deadline = new Date(goal.deadline);
      const now = new Date();
      daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    }

    return { percentage, completedMilestones, totalMilestones, daysRemaining };
  },

  // Budgets
  addBudget: (budget) => {
    const newBudget: Budget = {
      ...budget,
      id: `budget_${Date.now()}`,
      userId: '1',
      createdAt: new Date().toISOString()
    };
    set(state => ({ budgets: [...state.budgets, newBudget] }));
  },

  updateBudget: (id, updates) => {
    set(state => ({
      budgets: state.budgets.map(budget =>
        budget.id === id ? { ...budget, ...updates } : budget
      )
    }));
  },

  deleteBudget: (id) => {
    set(state => ({
      budgets: state.budgets.filter(budget => budget.id !== id)
    }));
  },

  getCategorySpentInPeriod: (categoryId, period, startDate) => {
    const { transactions } = get();
    const now = new Date();
    let periodStart: Date;

    if (startDate) {
      periodStart = new Date(startDate);
    } else {
      periodStart = new Date(now);
      if (period === 'weekly') {
        periodStart.setDate(now.getDate() - now.getDay());
      } else if (period === 'monthly') {
        periodStart.setDate(1);
      } else if (period === 'yearly') {
        periodStart.setMonth(0, 1);
      }
      periodStart.setHours(0, 0, 0, 0);
    }

    return transactions
      .filter(txn =>
        txn.type === 'expense' &&
        txn.categoryId === categoryId &&
        new Date(txn.date) >= periodStart &&
        new Date(txn.date) <= now
      )
      .reduce((total, txn) => total + txn.amount, 0);
  },

  getBudgetProgress: (budgetId) => {
    const { budgets, getCategorySpentInPeriod } = get();
    const budget = budgets.find(b => b.id === budgetId);

    if (!budget) {
      return { spent: 0, budget: 0, percentage: 0, remaining: 0 };
    }

    const spent = getCategorySpentInPeriod(budget.categoryId, budget.period, budget.startDate);
    const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
    const remaining = Math.max(0, budget.amount - spent);

    return { spent, budget: budget.amount, percentage, remaining };
  },

  checkBudgetAlerts: () => {
    const { budgets, getBudgetProgress, categories } = get();
    const alerts: Insight[] = [];

    budgets.filter(b => b.isActive).forEach(budget => {
      const progress = getBudgetProgress(budget.id);
      const category = categories.find(c => c.id === budget.categoryId);

      if (progress.percentage >= 100) {
        alerts.push({
          id: `budget_over_${budget.id}`,
          type: 'general',
          title: 'Budget Exceeded',
          message: `You've exceeded your ${budget.period} budget for ${category?.name || 'category'} by $${(progress.spent - progress.budget).toFixed(2)}.`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      } else if (progress.percentage >= 80) {
        alerts.push({
          id: `budget_warning_${budget.id}`,
          type: 'general',
          title: 'Budget Warning',
          message: `You're at ${progress.percentage.toFixed(1)}% of your ${budget.period} budget for ${category?.name || 'category'}.`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    });

    return alerts;
  },

  // Accounts
  accounts: [],
  
  addAccount: (account) => {
    const newAccount: Account = {
      ...account,
      id: `account_${Date.now()}`,
      userId: '1',
      createdAt: new Date().toISOString()
    };
    set(state => ({ accounts: [...state.accounts, newAccount] }));
  },

  updateAccount: (id, updates) => {
    set(state => ({
      accounts: state.accounts.map(acc => 
        acc.id === id ? { ...acc, ...updates } : acc
      )
    }));
  },

  deleteAccount: (id) => {
    set(state => ({
      accounts: state.accounts.filter(acc => acc.id !== id)
    }));
  },

  // Transactions
  transactions: [],
  
  addTransaction: (transaction) => {
    // Check for goal violations before adding expense
    if (transaction.type === 'expense') {
      const violatedGoal = get().checkGoalViolation(transaction.amount, transaction.categoryId);
      if (violatedGoal) {
        // Generate goal violation warning
        const insights = get().insights;
        const warningInsight = {
          id: `goal_warning_${Date.now()}`,
          type: 'goal_warning' as const,
          title: 'Protected Goal Warning',
          message: `This expense may affect your "${violatedGoal.name}" goal. Consider if this is necessary.`,
          isRead: false,
          createdAt: new Date().toISOString()
        };

        set(state => ({
          insights: [warningInsight, ...state.insights].slice(0, 3)
        }));
      }
    }

    const newTransaction: Transaction = {
      ...transaction,
      id: `transaction_${Date.now()}`,
      userId: '1',
      createdAt: new Date().toISOString()
    };

    // Update account balances
    const { accounts, updateAccount } = get();
    const account = accounts.find(acc => acc.id === transaction.accountId);

    if (account) {
      const balanceChange = transaction.type === 'expense'
        ? -transaction.amount
        : transaction.amount;
      updateAccount(account.id, { balance: account.balance + balanceChange });
    }

    // Handle transfers
    if (transaction.type === 'transfer' && transaction.toAccountId) {
      const toAccount = accounts.find(acc => acc.id === transaction.toAccountId);
      if (toAccount) {
        updateAccount(toAccount.id, { balance: toAccount.balance + transaction.amount });
      }
    }

    set(state => ({ transactions: [newTransaction, ...state.transactions] }));

    // Generate new insights
    setTimeout(() => get().generateInsights(), 100);
  },

  updateTransaction: (id, updates) => {
    set(state => {
      const transaction = state.transactions.find(txn => txn.id === id);
      if (!transaction) return state;

      const updatedTransaction = { ...transaction, ...updates };
      const { accounts, updateAccount } = get();

      // Reverse the old transaction's effect on balances
      const oldAccount = accounts.find(acc => acc.id === transaction.accountId);
      if (oldAccount) {
        const oldBalanceChange = transaction.type === 'expense'
          ? transaction.amount
          : transaction.type === 'income'
          ? -transaction.amount
          : 0; // transfers handled separately
        updateAccount(oldAccount.id, { balance: oldAccount.balance + oldBalanceChange });
      }

      // Handle old transfer destination
      if (transaction.type === 'transfer' && transaction.toAccountId) {
        const oldToAccount = accounts.find(acc => acc.id === transaction.toAccountId);
        if (oldToAccount) {
          updateAccount(oldToAccount.id, { balance: oldToAccount.balance - transaction.amount });
        }
      }

      // Apply the new transaction's effect on balances
      const newAccount = accounts.find(acc => acc.id === updatedTransaction.accountId);
      if (newAccount) {
        const newBalanceChange = updatedTransaction.type === 'expense'
          ? -updatedTransaction.amount
          : updatedTransaction.type === 'income'
          ? updatedTransaction.amount
          : 0; // transfers handled separately
        updateAccount(newAccount.id, { balance: newAccount.balance + newBalanceChange });
      }

      // Handle new transfer destination
      if (updatedTransaction.type === 'transfer' && updatedTransaction.toAccountId) {
        const newToAccount = accounts.find(acc => acc.id === updatedTransaction.toAccountId);
        if (newToAccount) {
          updateAccount(newToAccount.id, { balance: newToAccount.balance + updatedTransaction.amount });
        }
      }

      return {
        transactions: state.transactions.map(txn =>
          txn.id === id ? updatedTransaction : txn
        )
      };
    });
  },

  deleteTransaction: (id) => {
    set(state => {
      const transaction = state.transactions.find(txn => txn.id === id);
      if (!transaction) return state;

      const { accounts, updateAccount } = get();

      // Reverse the transaction's effect on balances
      const account = accounts.find(acc => acc.id === transaction.accountId);
      if (account) {
        const balanceChange = transaction.type === 'expense'
          ? transaction.amount
          : transaction.type === 'income'
          ? -transaction.amount
          : 0; // transfers handled separately
        updateAccount(account.id, { balance: account.balance + balanceChange });
      }

      // Handle transfer destination
      if (transaction.type === 'transfer' && transaction.toAccountId) {
        const toAccount = accounts.find(acc => acc.id === transaction.toAccountId);
        if (toAccount) {
          updateAccount(toAccount.id, { balance: toAccount.balance - transaction.amount });
        }
      }

      return {
        transactions: state.transactions.filter(txn => txn.id !== id)
      };
    });
  },

  // Categories
  categories: defaultCategories,
  
  addCategory: (category) => {
    const newCategory: Category = {
      ...category,
      id: `category_${Date.now()}`
    };
    set(state => ({ categories: [...state.categories, newCategory] }));
  },

  // Recurring Transactions
  recurringTransactions: [],
  
  addRecurringTransaction: (transaction) => {
    const newTransaction: RecurringTransaction = {
      ...transaction,
      id: `recurring_${Date.now()}`,
      userId: '1',
      createdAt: new Date().toISOString()
    };
    set(state => ({ 
      recurringTransactions: [...state.recurringTransactions, newTransaction] 
    }));
  },

  toggleRecurringTransaction: (id) => {
    set(state => ({
      recurringTransactions: state.recurringTransactions.map(txn => 
        txn.id === id ? { ...txn, isActive: !txn.isActive } : txn
      )
    }));
  },

  // Insights
  insights: [],
  
  dismissInsight: (id) => {
    set(state => ({
      insights: state.insights.filter(insight => insight.id !== id)
    }));
  },

  generateInsights: () => {
    const { transactions, categories, getTotalBalance, getSafeToSpend, incomeStreams, recurringTransactions, checkBudgetAlerts } = get();
    const recentTransactions = transactions.slice(0, 50);
    const insights: Insight[] = [];

    // Cash flow prediction
    const currentBalance = getTotalBalance();
    const safeToSpend = getSafeToSpend();

    // Calculate daily spending average from last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const last30DaysExpenses = recentTransactions.filter(txn =>
      txn.type === 'expense' && new Date(txn.date) >= thirtyDaysAgo
    );

    const dailySpendingAvg = last30DaysExpenses.length > 0
      ? last30DaysExpenses.reduce((sum, txn) => sum + txn.amount, 0) / 30
      : 0;

    // Predict when balance will be depleted
    if (dailySpendingAvg > 0 && currentBalance > 0) {
      const daysUntilBroke = Math.floor(currentBalance / dailySpendingAvg);
      const brokeDate = new Date();
      brokeDate.setDate(brokeDate.getDate() + daysUntilBroke);

      if (daysUntilBroke <= 30) {
        insights.push({
          id: `insight_cashflow_${Date.now()}`,
          type: 'general',
          title: 'Cash Flow Alert',
          message: `At this rate, you'll be broke by ${brokeDate.toLocaleDateString()}. Consider reducing expenses or increasing income.`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    }

    // Check for upcoming conflicts (next 30 days)
    const next30Days = new Date();
    next30Days.setDate(next30Days.getDate() + 30);

    const upcomingExpenses = recurringTransactions
      .filter(txn => txn.isActive && txn.type === 'expense')
      .map(txn => {
        let amount = txn.amount;
        if (txn.frequency === 'weekly') amount *= 4;
        if (txn.frequency === 'yearly') amount /= 12;
        return { ...txn, monthlyAmount: amount };
      })
      .sort((a, b) => b.monthlyAmount - a.monthlyAmount);

    if (upcomingExpenses.length >= 2) {
      const topTwo = upcomingExpenses.slice(0, 2);
      const ratio = topTwo[0].monthlyAmount / (topTwo[1].monthlyAmount + 1); // +1 to avoid division by zero

      if (ratio > 3) {
        insights.push({
          id: `insight_conflict_${Date.now()}`,
          type: 'general',
          title: 'Expense Conflict',
          message: `Your ${categories.find(c => c.id === topTwo[0].categoryId)?.name || 'major expense'} will dominate your budget. Consider balancing your spending.`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    }

    // Risk level assessment for next 7 days
    const next7DaysExpenses = recurringTransactions
      .filter(txn => txn.isActive && txn.type === 'expense')
      .reduce((total, txn) => {
        if (txn.frequency === 'weekly') return total + txn.amount;
        if (txn.frequency === 'monthly') return total + (txn.amount / 4);
        return total;
      }, 0);

    const next7DaysIncome = incomeStreams
      .filter(stream => stream.isActive)
      .reduce((total, stream) => {
        let weeklyAmount = stream.amount;
        if (stream.frequency === 'monthly') weeklyAmount /= 4;
        if (stream.frequency === 'yearly') weeklyAmount /= 52;

        const confidenceMultiplier = stream.confidence === 'high' ? 1 :
                                   stream.confidence === 'medium' ? 0.7 : 0.4;
        return total + (weeklyAmount * confidenceMultiplier);
      }, 0);

    const net7Days = next7DaysIncome - next7DaysExpenses - (dailySpendingAvg * 7);

    if (net7Days < -currentBalance * 0.1) {
      insights.push({
        id: `insight_risk_${Date.now()}`,
        type: 'general',
        title: 'High Risk Week Ahead',
        message: `Next 7 days risk level: ⚠️ High. Expected cash flow: -$${Math.abs(net7Days).toFixed(0)}. Plan carefully.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    // Simple insight: Check for spending spikes in last 7 days
    const last7Days = recentTransactions.filter(txn => {
      const txnDate = new Date(txn.date);
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return txnDate >= sevenDaysAgo && txn.type === 'expense';
    });

    if (last7Days.length > 5) {
      const totalSpent = last7Days.reduce((sum, txn) => sum + txn.amount, 0);
      const category = categories.find(c => c.id === last7Days[0].categoryId);

      insights.push({
        id: `insight_spike_${Date.now()}`,
        type: 'spending_spike',
        title: 'Active Week',
        message: `You've made ${last7Days.length} transactions this week. Total spent: $${totalSpent.toFixed(2)}`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    // Add budget alerts
    const budgetAlerts = checkBudgetAlerts();
    insights.push(...budgetAlerts);

    // Only keep the latest 3 insights
    set(state => ({
      insights: [...insights, ...state.insights].slice(0, 3)
    }));
  },

  // Calculations
  getTotalBalance: () => {
    const { accounts } = get();
    return accounts.reduce((total, account) => total + account.balance, 0);
  },

  getSafeToSpend: () => {
    const { getTotalBalance, recurringTransactions, incomeStreams } = get();
    const totalBalance = getTotalBalance();

    // Calculate expected monthly income based on confidence levels
    const expectedMonthlyIncome = incomeStreams
      .filter(stream => stream.isActive)
      .reduce((total, stream) => {
        let monthlyAmount = stream.amount;
        if (stream.frequency === 'weekly') monthlyAmount *= 4;
        if (stream.frequency === 'yearly') monthlyAmount /= 12;

        // Apply confidence multiplier
        const confidenceMultiplier = stream.confidence === 'high' ? 1 :
                                   stream.confidence === 'medium' ? 0.7 : 0.4;

        return total + (monthlyAmount * confidenceMultiplier);
      }, 0);

    // Calculate upcoming recurring expenses for this month
    const monthlyRecurring = recurringTransactions
      .filter(txn => txn.isActive && txn.type === 'expense')
      .reduce((total, txn) => {
        if (txn.frequency === 'monthly') return total + txn.amount;
        if (txn.frequency === 'weekly') return total + (txn.amount * 4);
        if (txn.frequency === 'yearly') return total + (txn.amount / 12);
        return total;
      }, 0);

    return Math.max(0, totalBalance + expectedMonthlyIncome - monthlyRecurring);
  },

  getTodaySpending: () => {
    const { transactions } = get();
    const today = new Date().toDateString();
    return transactions
      .filter(txn => txn.type === 'expense' && new Date(txn.date).toDateString() === today)
      .reduce((total, txn) => total + txn.amount, 0);
  },

  getDailyBudget: () => {
    const { getSafeToSpend } = get();
    const safeToSpend = getSafeToSpend();
    const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    return Math.max(0, safeToSpend / daysInMonth);
  },

  getYesterdaySpending: () => {
    const { transactions } = get();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toDateString();
    return transactions
      .filter(txn => txn.type === 'expense' && new Date(txn.date).toDateString() === yesterdayString)
      .reduce((total, txn) => total + txn.amount, 0);
  },

  getRecentTransactions: (limit = 10) => {
    const { transactions } = get();
    return transactions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }
    }),
    {
      name: 'app-storage',
    }
  )
);