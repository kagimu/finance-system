import { motion } from 'framer-motion';
import { Target, Plus, Shield, AlertTriangle, Calendar, TrendingUp, CheckCircle, Circle } from 'lucide-react';
import { Card } from '../ui/Card';
import { useAppStore } from '../../store/appStore';
import { Goal } from '../../types';
import { formatCurrency } from '../../utils/currency';

export const GoalsCard: React.FC = () => {
  const { goals, updateGoal, getGoalProgress } = useAppStore();

  const getProgressColor = (current: number, target: number) => {
    const percentage = (current / target) * 100;
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 75) return 'bg-blue-500';
    if (percentage >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getPriorityColor = (priority: Goal['priority']) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const getCategoryDisplay = (category: Goal['category']) => {
    const categoryMap = {
      emergency_fund: { name: 'Emergency Fund', icon: '🛡️', color: 'bg-red-100 text-red-800' },
      vacation: { name: 'Vacation', icon: '🏖️', color: 'bg-blue-100 text-blue-800' },
      car_purchase: { name: 'Car Purchase', icon: '🚗', color: 'bg-green-100 text-green-800' },
      house_down_payment: { name: 'House Down Payment', icon: '🏠', color: 'bg-purple-100 text-purple-800' },
      education: { name: 'Education', icon: '🎓', color: 'bg-indigo-100 text-indigo-800' },
      retirement: { name: 'Retirement', icon: '🏖️', color: 'bg-teal-100 text-teal-800' },
      investment: { name: 'Investment', icon: '📈', color: 'bg-orange-100 text-orange-800' },
      debt_payoff: { name: 'Debt Payoff', icon: '💳', color: 'bg-pink-100 text-pink-800' },
      wedding: { name: 'Wedding', icon: '💍', color: 'bg-rose-100 text-rose-800' },
      business: { name: 'Business', icon: '💼', color: 'bg-cyan-100 text-cyan-800' },
      other: { name: 'Other', icon: '🎯', color: 'bg-gray-100 text-gray-800' }
    };
    return categoryMap[category] || categoryMap.other;
  };

  const formatDeadline = (deadline?: string) => {
    if (!deadline) return null;
    const date = new Date(deadline);
    const now = new Date();
    const daysDiff = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff < 0) return { text: 'Overdue', color: 'text-red-600' };
    if (daysDiff === 0) return { text: 'Due today', color: 'text-orange-600' };
    if (daysDiff === 1) return { text: 'Due tomorrow', color: 'text-yellow-600' };
    if (daysDiff <= 7) return { text: `${daysDiff} days left`, color: 'text-blue-600' };
    return { text: date.toLocaleDateString(), color: 'text-gray-600' };
  };

  if (goals.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="border-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Target className="text-blue-600" size={20} />
            <h3 className="text-lg font-semibold text-gray-900">Financial Goals</h3>
          </div>
          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors">
            <Plus size={16} />
          </button>
        </div>

        <div className="space-y-4">
          {goals.map((goal) => {
            const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            const goalProgress = getGoalProgress(goal.id);
            const categoryInfo = getCategoryDisplay(goal.category);
            const deadlineInfo = formatDeadline(goal.deadline);

            return (
              <motion.div
                key={goal.id}
                className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-lg">{categoryInfo.icon}</span>
                      <h4 className="font-medium text-gray-900">{goal.name}</h4>
                      {goal.isProtected && (
                        <span title="Protected Goal">
                          <Shield size={14} className="text-blue-600" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${categoryInfo.color}`}>
                        {categoryInfo.name}
                      </span>
                      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(goal.priority)}`}>
                        {goal.priority} priority
                      </div>
                      {deadlineInfo && (
                        <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${deadlineInfo.color} bg-opacity-50`}>
                          <Calendar size={10} className="mr-1" />
                          {deadlineInfo.text}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Target</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(goal.targetAmount)}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-600">
                      {formatCurrency(goal.currentAmount)} saved
                    </span>
                    <span className="text-sm text-gray-600">
                      {progress.toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <motion.div
                      className={`rounded-full h-3 ${getProgressColor(goal.currentAmount, goal.targetAmount)}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.8, delay: 0.5 }}
                    />
                  </div>
                </div>

                {/* Milestones */}
                {goal.milestones.length > 0 && (
                  <div className="mb-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp size={14} className="text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">
                        Milestones ({goalProgress.completedMilestones}/{goalProgress.totalMilestones})
                      </span>
                    </div>
                    <div className="space-y-1">
                      {goal.milestones.slice(0, 3).map((milestone) => (
                        <div key={milestone.id} className="flex items-center space-x-2">
                          {milestone.isCompleted ? (
                            <CheckCircle size={12} className="text-green-600" />
                          ) : (
                            <Circle size={12} className="text-gray-400" />
                          )}
                          <span className={`text-xs ${milestone.isCompleted ? 'text-green-700 line-through' : 'text-gray-600'}`}>
                            {milestone.name} - {formatCurrency(milestone.targetAmount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Automated Contribution Status */}
                {goal.automatedContribution?.isEnabled && (
                  <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <TrendingUp size={14} className="text-green-600" />
                      <span className="text-xs text-green-800">
                        Auto-saving {formatCurrency(goal.automatedContribution.amount)} {goal.automatedContribution.frequency}
                      </span>
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => updateGoal(goal.id, {
                      currentAmount: Math.min(goal.currentAmount + 10000, goal.targetAmount)
                    })}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add UGX 10k
                  </button>
                  <button
                    onClick={() => updateGoal(goal.id, {
                      currentAmount: Math.min(goal.currentAmount + 50000, goal.targetAmount)
                    })}
                    className="flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Add UGX 50k
                  </button>
                </div>

                {goal.isProtected && goal.currentAmount < goal.targetAmount && (
                  <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield size={14} className="text-blue-600" />
                      <span className="text-xs text-blue-800">
                        Protected: App will warn before expenses that could affect this goal
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {goals.some(goal => goal.isProtected) && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <AlertTriangle size={16} className="text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">Goal Protection Active</p>
                <p>You'll be warned before expenses that could impact your protected goals.</p>
              </div>
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
};