export interface User {
  id: string;
  email: string;
  name: string;
  currency: string;
  createdAt: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'mobile_money' | 'savings';
  balance: number;
  userId: string;
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  isDefault: boolean;
  userId?: string;
}

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense' | 'transfer';
  categoryId: string;
  accountId: string;
  toAccountId?: string; // For transfers
  description?: string;
  date: string;
  userId: string;
  isRecurring: boolean;
  recurringId?: string;
  mood?: 'relaxed' | 'stressed' | 'celebrating' | 'low_mood' | 'neutral';
  createdAt: string;
}

export interface RecurringTransaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: string;
  accountId: string;
  description: string;
  frequency: 'weekly' | 'monthly' | 'yearly';
  nextDate: string;
  isActive: boolean;
  userId: string;
  createdAt: string;
}

export interface GoalMilestone {
  id: string;
  name: string;
  targetAmount: number;
  isCompleted: boolean;
  completedAt?: string;
}

export interface AutomatedContribution {
  isEnabled: boolean;
  amount: number;
  frequency: 'weekly' | 'monthly' | 'bi-weekly';
  nextContributionDate: string;
  sourceAccountId: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category: 'emergency_fund' | 'vacation' | 'car_purchase' | 'house_down_payment' | 'education' | 'retirement' | 'investment' | 'debt_payoff' | 'wedding' | 'business' | 'other';
  categoryId?: string; // If tied to a specific category
  isProtected: boolean; // Protected goals warn before spending
  priority: 'high' | 'medium' | 'low';
  deadline?: string;
  milestones: GoalMilestone[];
  automatedContribution?: AutomatedContribution;
  description?: string;
  createdAt: string;
}

export interface Insight {
  id: string;
  type: 'spending_spike' | 'category_trend' | 'general' | 'goal_warning';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  period: 'weekly' | 'monthly' | 'yearly';
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  createdAt: string;
  userId: string;
}

export interface IncomeStream {
  id: string;
  name: string;
  amount: number;
  frequency: 'weekly' | 'monthly' | 'yearly' | 'irregular';
  confidence: 'high' | 'medium' | 'low';
  isActive: boolean;
}

export interface OnboardingData {
  currency: string;
  incomeStreams: IncomeStream[];
  accounts: Array<{
    name: string;
    type: Account['type'];
    balance: number;
  }>;
}