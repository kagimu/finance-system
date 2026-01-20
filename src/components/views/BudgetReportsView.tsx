import React, { useState, useMemo } from 'react';
import { Download, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAppStore } from '../../store/appStore';
import { Budget, Category } from '../../types';
import { formatCurrency } from '../../utils/currency';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

type TimePeriod = 'current_month' | 'last_month' | 'current_year' | 'last_year' | 'custom';

interface BudgetReportData {
  budget: Budget;
  category: Category;
  budgeted: number;
  actual: number;
  variance: number;
  percentage: number;
}

const BudgetReportsView: React.FC = () => {
  const { budgets, categories, transactions } = useAppStore();
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('current_month');

  const getPeriodDates = (period: TimePeriod) => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date = new Date(now);

    switch (period) {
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

  const reportData: BudgetReportData[] = useMemo(() => {
    const { startDate, endDate } = getPeriodDates(selectedPeriod);
    const activeBudgets = budgets.filter(b => b.isActive);

    return activeBudgets.map(budget => {
      const category = categories.find(c => c.id === budget.categoryId);
      if (!category) return null;

      // Calculate actual spending for the selected period
      const actual = transactions
        .filter(txn =>
          txn.type === 'expense' &&
          txn.categoryId === budget.categoryId &&
          new Date(txn.date) >= startDate &&
          new Date(txn.date) <= endDate
        )
        .reduce((total, txn) => total + txn.amount, 0);

      const budgeted = budget.amount;
      const variance = actual - budgeted;
      const percentage = budgeted > 0 ? (actual / budgeted) * 100 : 0;

      return {
        budget,
        category,
        budgeted,
        actual,
        variance,
        percentage
      };
    }).filter(Boolean) as BudgetReportData[];
  }, [budgets, categories, selectedPeriod, transactions]);

  const handleExport = () => {
    if (reportData.length === 0) return;

    const csvHeaders = ['Category', 'Budgeted', 'Actual', 'Variance', '% Used'];
    const csvRows = reportData.map(data => [
      data.category.name,
      data.budgeted.toString(),
      data.actual.toString(),
      data.variance.toString(),
      data.percentage.toFixed(1) + '%'
    ]);

    const csvContent = [csvHeaders, ...csvRows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `budget-report-${selectedPeriod}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const periodOptions = [
    { value: 'current_month', label: 'Current Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'current_year', label: 'Current Year' },
    { value: 'last_year', label: 'Last Year' }
  ];

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Budget Reports</h1>
        <Button onClick={handleExport} className="flex items-center gap-2">
          <Download size={16} />
          Export Report
        </Button>
      </div>

      {/* Time Period Selector */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <Calendar size={20} className="text-gray-600" />
          <label className="font-medium text-gray-700">Time Period:</label>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as TimePeriod)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {periodOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Budget Performance Table */}
      <Card className="p-4">
        <h2 className="text-lg font-semibold mb-4">Budget vs Actual Performance</h2>
        {reportData.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No active budgets found for the selected period.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-4 font-medium text-gray-700">Category</th>
                  <th className="text-right py-2 px-4 font-medium text-gray-700">Budgeted</th>
                  <th className="text-right py-2 px-4 font-medium text-gray-700">Actual</th>
                  <th className="text-right py-2 px-4 font-medium text-gray-700">Variance</th>
                  <th className="text-right py-2 px-4 font-medium text-gray-700">% Used</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((data) => (
                  <tr key={data.budget.id} className="border-b border-gray-100">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{data.category.icon}</span>
                        <span className="font-medium">{data.category.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">{formatCurrency(data.budgeted)}</td>
                    <td className="py-3 px-4 text-right">{formatCurrency(data.actual)}</td>
                    <td className={`py-3 px-4 text-right font-medium ${
                      data.variance > 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {data.variance > 0 ? '+' : ''}{formatCurrency(data.variance)}
                    </td>
                    <td className={`py-3 px-4 text-right font-medium ${
                      data.percentage > 100 ? 'text-red-600' :
                      data.percentage > 80 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {data.percentage.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Budget vs Actual Chart */}
      {reportData.length > 0 && (
        <Card className="p-4">
          <h2 className="text-lg font-semibold mb-4">Budget vs Actual Comparison</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={reportData.map(data => ({
              category: data.category.name,
              Budgeted: data.budgeted,
              Actual: data.actual
            }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis tickFormatter={(value) => formatCurrency(value)} />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Legend />
              <Bar dataKey="Budgeted" fill="#3B82F6" />
              <Bar dataKey="Actual" fill="#EF4444" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Summary Statistics */}
      {reportData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4">
            <h3 className="font-medium text-gray-700 mb-2">Total Budgeted</h3>
            <p className="text-2xl font-bold text-blue-600">
              {formatCurrency(reportData.reduce((sum, data) => sum + data.budgeted, 0))}
            </p>
          </Card>
          <Card className="p-4">
            <h3 className="font-medium text-gray-700 mb-2">Total Spent</h3>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(reportData.reduce((sum, data) => sum + data.actual, 0))}
            </p>
          </Card>
          <Card className="p-4">
            <h3 className="font-medium text-gray-700 mb-2">Overall Variance</h3>
            <p className={`text-2xl font-bold ${
              reportData.reduce((sum, data) => sum + data.variance, 0) > 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              {formatCurrency(reportData.reduce((sum, data) => sum + data.variance, 0))}
            </p>
          </Card>
        </div>
      )}
    </div>
  );
};

export default BudgetReportsView;