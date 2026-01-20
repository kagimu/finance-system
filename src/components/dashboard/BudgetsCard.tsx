import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { useAppStore } from '../../store/appStore';
import { formatCurrency } from '../../utils/currency';

export const BudgetsCard: React.FC = () => {
  const { budgets, getBudgetProgress } = useAppStore();

  const activeBudgets = budgets.filter(b => b.isActive);

  if (activeBudgets.length === 0) {
    return null;
  }

  const totalBudgeted = activeBudgets.reduce((sum, budget) => sum + budget.amount, 0);
  const totalSpent = activeBudgets.reduce((sum, budget) => {
    const progress = getBudgetProgress(budget.id);
    return sum + progress.spent;
  }, 0);

  const overBudgetCount = activeBudgets.filter(budget => {
    const progress = getBudgetProgress(budget.id);
    return progress.percentage > 100;
  }).length;

  const warningCount = activeBudgets.filter(budget => {
    const progress = getBudgetProgress(budget.id);
    return progress.percentage >= 80 && progress.percentage <= 100;
  }).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
    >
      <Card className="border-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Wallet className="text-blue-600" size={20} />
            <h3 className="text-lg font-semibold text-gray-900">Budgets</h3>
          </div>
          <div className="flex items-center space-x-2">
            {overBudgetCount > 0 && (
              <div className="flex items-center space-x-1 text-red-600">
                <AlertTriangle size={14} />
                <span className="text-sm font-medium">{overBudgetCount}</span>
              </div>
            )}
            {warningCount > 0 && (
              <div className="flex items-center space-x-1 text-yellow-600">
                <TrendingUp size={14} />
                <span className="text-sm font-medium">{warningCount}</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {/* Overall Summary */}
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm text-gray-600">Total Budgeted</p>
              <p className="font-semibold text-gray-900">{formatCurrency(totalBudgeted)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Spent This Period</p>
              <p className={`font-semibold ${totalSpent > totalBudgeted ? 'text-red-600' : 'text-green-600'}`}>
                {formatCurrency(totalSpent)}
              </p>
            </div>
          </div>

          {/* Top Budgets */}
          {activeBudgets.slice(0, 3).map((budget) => {
            const progress = getBudgetProgress(budget.id);
            const percentage = Math.min(progress.percentage, 100);

            return (
              <div key={budget.id} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {budget.period} Budget
                    </span>
                    <span className="text-sm text-gray-600">
                      {progress.percentage.toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <motion.div
                      className={`rounded-full h-1.5 ${
                        progress.percentage > 100 ? 'bg-red-500' :
                        progress.percentage > 80 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.8, delay: 0.3 }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {activeBudgets.length > 3 && (
            <p className="text-sm text-gray-500 text-center">
              +{activeBudgets.length - 3} more budgets
            </p>
          )}
        </div>
      </Card>
    </motion.div>
  );
};