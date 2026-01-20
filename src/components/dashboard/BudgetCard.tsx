import React from 'react';
import { motion } from 'framer-motion';
import { Edit, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { useAppStore } from '../../store/appStore';
import { Budget } from '../../types';
import { formatCurrency } from '../../utils/currency';

interface BudgetCardProps {
  budget: Budget;
  onEdit?: () => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({ budget, onEdit }) => {
  const { getBudgetProgress, categories } = useAppStore();
  const progress = getBudgetProgress(budget.id);
  const category = categories.find(c => c.id === budget.categoryId);

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-yellow-500';
    if (percentage >= 50) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStatusIcon = (percentage: number) => {
    if (percentage >= 100) return <AlertTriangle size={16} className="text-red-500" />;
    if (percentage >= 80) return <TrendingUp size={16} className="text-yellow-500" />;
    return <TrendingUp size={16} className="text-green-500" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="border-2 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <h4 className="font-medium text-gray-900">{category?.name || 'Unknown Category'}</h4>
              {getStatusIcon(progress.percentage)}
            </div>
            <div className="text-sm text-gray-600 capitalize">
              {budget.period} Budget
            </div>
          </div>
          {onEdit && (
            <button
              onClick={onEdit}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
            >
              <Edit size={16} />
            </button>
          )}
        </div>

        <div className="mb-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-gray-600">
              {formatCurrency(progress.spent)} spent
            </span>
            <span className="text-sm text-gray-600">
              {progress.percentage.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className={`rounded-full h-2 ${getProgressColor(progress.percentage)}`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progress.percentage, 100)}%` }}
              transition={{ duration: 0.8, delay: 0.2 }}
            />
          </div>
        </div>

        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Budget: {formatCurrency(budget.amount)}</span>
          <span className={`font-medium ${progress.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
            {progress.remaining < 0 ? 'Over by ' : 'Remaining: '}
            {formatCurrency(Math.abs(progress.remaining))}
          </span>
        </div>
      </Card>
    </motion.div>
  );
};