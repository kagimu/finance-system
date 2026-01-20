import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { useAppStore } from '../../store/appStore';
import { formatCurrency } from '../../utils/currency';

export const DailySpendCard: React.FC = () => {
  const { getTodaySpending, getDailyBudget, getYesterdaySpending } = useAppStore();

  const todaySpending = getTodaySpending();
  const dailyBudget = getDailyBudget();
  const yesterdaySpending = getYesterdaySpending();

  const remainingToday = Math.max(0, dailyBudget - todaySpending);
  const overspendToday = Math.max(0, todaySpending - dailyBudget);
  const overspendYesterday = Math.max(0, yesterdaySpending - dailyBudget);

  const getStatusColor = () => {
    if (overspendToday > 0) return 'text-red-600 bg-red-50 border-red-200';
    if (remainingToday < dailyBudget * 0.2) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const getStatusIcon = () => {
    if (overspendToday > 0) return <AlertTriangle className="text-red-500" size={20} />;
    if (remainingToday < dailyBudget * 0.2) return <TrendingDown className="text-orange-500" size={20} />;
    return <TrendingUp className="text-green-500" size={20} />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <Card className={`border-2 ${getStatusColor()}`}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-gray-600 text-sm mb-1">Daily Budget</p>
            <h3 className="text-2xl font-bold text-gray-900">
              {formatCurrency(dailyBudget)}
            </h3>
          </div>
          <div className="p-2 rounded-full bg-white bg-opacity-50">
            {getStatusIcon()}
          </div>
        </div>

        <div className="space-y-3">
          {/* Today's Status */}
          <div className="flex justify-between items-center">
            <span className="text-gray-600 text-sm">
              {overspendToday > 0 ? 'Overspent today' : 'Remaining today'}
            </span>
            <span className={`font-semibold ${overspendToday > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {overspendToday > 0
                ? `+${formatCurrency(overspendToday)}`
                : formatCurrency(remainingToday)
              }
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className={`rounded-full h-2 ${overspendToday > 0 ? 'bg-red-500' : 'bg-green-500'}`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((todaySpending / dailyBudget) * 100, 100)}%` }}
              transition={{ duration: 0.8, delay: 0.3 }}
            />
          </div>

          {/* Yesterday's Status */}
          {overspendYesterday > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex items-center space-x-2 p-2 bg-red-50 rounded-lg border border-red-200"
            >
              <AlertTriangle size={16} className="text-red-500" />
              <span className="text-sm text-red-700">
                Yesterday you overspent by {formatCurrency(overspendYesterday)}
              </span>
            </motion.div>
          )}

          {/* Encouraging Message */}
          {remainingToday > 0 && !overspendToday && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-center p-3 bg-green-50 rounded-lg border border-green-200"
            >
              <p className="text-sm text-green-700 font-medium">
                You can still spend {formatCurrency(remainingToday)} today
              </p>
            </motion.div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};