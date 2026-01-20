import React, { useState, useMemo } from 'react';
import { Download, TrendingUp, PieChart, BarChart3, DollarSign } from 'lucide-react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  Area,
  AreaChart
} from 'recharts';
import { useAppStore } from '../../store/appStore';
import { formatCurrency } from '../../utils/currency';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

type PieLabelProps = {
  name?: string;
  percent?: number;
};

type TimePeriod = 'current_week' | 'current_month' | 'last_month' | 'current_year' | 'last_year' | 'custom';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C'];

const AnalyticsView: React.FC = () => {
  const { transactions, categories } = useAppStore();
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('current_month');

  const getPeriodDates = (period: TimePeriod) => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date = new Date(now);

    switch (period) {
      case 'current_week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        break;
      case 'current_month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'last_month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case 'current_year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case 'last_year':
        startDate = new Date(now.getFullYear() - 1, 0, 1);
        endDate = new Date(now.getFullYear() - 1, 11, 31);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    return { startDate, endDate };
  };

  const { startDate, endDate } = getPeriodDates(selectedPeriod);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate >= startDate && transactionDate <= endDate;
    });
  }, [transactions, startDate, endDate]);

  // Spending by category data
  const spendingByCategory = useMemo(() => {
    const categoryMap = new Map<string, number>();

    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const current = categoryMap.get(t.categoryId) || 0;
        categoryMap.set(t.categoryId, current + t.amount);
      });

    return Array.from(categoryMap.entries())
      .map(([categoryId, amount]) => {
        const category = categories.find(c => c.id === categoryId);
        return {
          name: category?.name || 'Unknown',
          value: amount,
          color: category?.color || '#8884D8'
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions, categories]);

  // Monthly/Weekly spending trends
  const spendingTrends = useMemo(() => {
    const trends = new Map<string, { income: number; expense: number }>();
    const isWeekly = selectedPeriod === 'current_week';

    filteredTransactions.forEach(t => {
      const date = new Date(t.date);
      let key: string;

      if (isWeekly) {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }

      const current = trends.get(key) || { income: 0, expense: 0 };
      if (t.type === 'income') {
        current.income += t.amount;
      } else if (t.type === 'expense') {
        current.expense += t.amount;
      }
      trends.set(key, current);
    });

    return Array.from(trends.entries())
      .map(([date, data]) => ({
        date: isWeekly ? `Week of ${date}` : new Date(date + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        income: data.income,
        expense: data.expense,
        net: data.income - data.expense
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredTransactions, selectedPeriod]);

  // Income vs Expense comparison
  const incomeVsExpense = useMemo(() => {
    const totalIncome = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return [
      { name: 'Income', value: totalIncome, color: '#00C49F' },
      { name: 'Expense', value: totalExpense, color: '#FF8042' }
    ];
  }, [filteredTransactions]);

  // Top spending categories list
  const topSpendingCategories = useMemo(() => {
    return spendingByCategory.slice(0, 5);
  }, [spendingByCategory]);

  const exportData = () => {
    const data = {
      period: selectedPeriod,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      spendingByCategory,
      spendingTrends,
      incomeVsExpense,
      totalIncome: incomeVsExpense[0].value,
      totalExpense: incomeVsExpense[1].value,
      netIncome: incomeVsExpense[0].value - incomeVsExpense[1].value
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <div className="flex gap-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as TimePeriod)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="current_week">Current Week</option>
            <option value="current_month">Current Month</option>
            <option value="last_month">Last Month</option>
            <option value="current_year">Current Year</option>
            <option value="last_year">Last Year</option>
          </select>
          <Button onClick={exportData} variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center">
            <DollarSign className="text-green-500 mr-2" size={24} />
            <div>
              <p className="text-sm text-gray-600">Total Income</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(incomeVsExpense[0].value)}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center">
            <DollarSign className="text-red-500 mr-2" size={24} />
            <div>
              <p className="text-sm text-gray-600">Total Expenses</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(incomeVsExpense[1].value)}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center">
            <TrendingUp className={`mr-2 ${incomeVsExpense[0].value - incomeVsExpense[1].value >= 0 ? 'text-green-500' : 'text-red-500'}`} size={24} />
            <div>
              <p className="text-sm text-gray-600">Net Income</p>
              <p className={`text-xl font-bold ${incomeVsExpense[0].value - incomeVsExpense[1].value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(incomeVsExpense[0].value - incomeVsExpense[1].value)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category Pie Chart */}
        <Card>
          <div className="flex items-center mb-4">
            <PieChart className="text-blue-500 mr-2" size={20} />
            <h3 className="text-lg font-semibold">Spending by Category</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPieChart>
              <Pie
                data={spendingByCategory}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: PieLabelProps) => name && percent ? `${name} ${(percent * 100).toFixed(0)}%` : ''}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {spendingByCategory.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number | undefined) => value ? formatCurrency(value) : '0'} />
            </RechartsPieChart>
          </ResponsiveContainer>
        </Card>

        {/* Income vs Expense Comparison */}
        <Card>
          <div className="flex items-center mb-4">
            <BarChart3 className="text-purple-500 mr-2" size={20} />
            <h3 className="text-lg font-semibold">Income vs Expenses</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={incomeVsExpense}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip formatter={(value: number | undefined) => value ? formatCurrency(value) : '0'} />
              <Bar dataKey="value" fill="#8884d8">
                {incomeVsExpense.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Spending Trends Line Chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center mb-4">
            <TrendingUp className="text-green-500 mr-2" size={20} />
            <h3 className="text-lg font-semibold">
              {selectedPeriod === 'current_week' ? 'Weekly' : 'Monthly'} Spending Trends
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={spendingTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip formatter={(value: number | undefined) => value ? formatCurrency(value) : '0'} />
              <Legend />
              <Area type="monotone" dataKey="income" stackId="1" stroke="#00C49F" fill="#00C49F" />
              <Area type="monotone" dataKey="expense" stackId="2" stroke="#FF8042" fill="#FF8042" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Spending Categories List */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Top Spending Categories</h3>
        <div className="space-y-3">
          {topSpendingCategories.map((category) => (
            <div key={category.name} className="flex items-center justify-between">
              <div className="flex items-center">
                <div
                  className="w-4 h-4 rounded mr-3"
                  style={{ backgroundColor: category.color }}
                />
                <span className="font-medium">{category.name}</span>
              </div>
              <div className="text-right">
                <span className="font-bold">{formatCurrency(category.value)}</span>
                <span className="text-sm text-gray-500 ml-2">
                  ({((category.value / spendingByCategory.reduce((sum, c) => sum + c.value, 0)) * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AnalyticsView;