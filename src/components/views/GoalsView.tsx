import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GoalsCard } from '../dashboard/GoalsCard';
import { useAppStore } from '../../store/appStore';
import { Goal } from '../../types';
import { Plus, Filter, Target, TrendingUp, Calendar, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { formatCurrency } from '../../utils/currency';

const GoalsView: React.FC = () => {
  const { goals, getGoalProgress } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<Goal['category'] | 'all'>('all');

  const categories = [
    { value: 'all', label: 'All Goals', icon: '🎯' },
    { value: 'emergency_fund', label: 'Emergency Fund', icon: '🛡️' },
    { value: 'vacation', label: 'Vacation', icon: '🏖️' },
    { value: 'car_purchase', label: 'Car Purchase', icon: '🚗' },
    { value: 'house_down_payment', label: 'House', icon: '🏠' },
    { value: 'education', label: 'Education', icon: '🎓' },
    { value: 'retirement', label: 'Retirement', icon: '🏖️' },
    { value: 'investment', label: 'Investment', icon: '📈' },
    { value: 'debt_payoff', label: 'Debt Payoff', icon: '💳' },
    { value: 'wedding', label: 'Wedding', icon: '💍' },
    { value: 'business', label: 'Business', icon: '💼' },
    { value: 'other', label: 'Other', icon: '🎯' }
  ];

  const filteredGoals = selectedCategory === 'all'
    ? goals
    : goals.filter(goal => goal.category === selectedCategory);

  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  const upcomingDeadlines = goals
    .filter(goal => goal.deadline)
    .map(goal => ({
      ...goal,
      daysRemaining: Math.ceil((new Date(goal.deadline!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    }))
    .filter(goal => goal.daysRemaining <= 30 && goal.daysRemaining >= 0)
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Financial Goals</h1>
        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus size={16} />
          <span>Add Goal</span>
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Saved</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(totalSaved)}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="text-green-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Overall Progress</p>
                <p className="text-xl font-bold text-gray-900">{overallProgress.toFixed(1)}%</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Calendar className="text-orange-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Goals</p>
                <p className="text-xl font-bold text-gray-900">{goals.length}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Upcoming Deadlines */}
      {upcomingDeadlines.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-4 border-orange-200 bg-orange-50">
            <div className="flex items-center space-x-2 mb-3">
              <AlertCircle className="text-orange-600" size={20} />
              <h3 className="font-semibold text-orange-900">Upcoming Deadlines</h3>
            </div>
            <div className="space-y-2">
              {upcomingDeadlines.slice(0, 3).map((goal) => (
                <div key={goal.id} className="flex items-center justify-between">
                  <span className="text-sm text-orange-800">{goal.name}</span>
                  <span className="text-sm font-medium text-orange-900">
                    {goal.daysRemaining === 0 ? 'Due today' : `${goal.daysRemaining} days`}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Category Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Filter size={16} className="text-gray-600" />
            <h3 className="font-semibold text-gray-900">Filter by Category</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value as Goal['category'] | 'all')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category.value
                    ? 'bg-blue-100 text-blue-800 border-blue-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.label}</span>
                {category.value !== 'all' && (
                  <span className="text-xs bg-gray-200 px-1 rounded">
                    {goals.filter(g => g.category === category.value).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Goals List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <GoalsCard />
      </motion.div>
    </div>
  );
};

export default GoalsView;