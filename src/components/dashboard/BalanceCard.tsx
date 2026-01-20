import { motion } from 'framer-motion';
import { Eye, EyeOff, TrendingUp, TrendingDown } from 'lucide-react';
import { useState } from 'react';
import { Card } from '../ui/Card';
import { useAppStore } from '../../store/appStore';
import { formatCurrency } from '../../utils/currency';

export const BalanceCard: React.FC = () => {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const { getTotalBalance, getSafeToSpend } = useAppStore();

  const totalBalance = getTotalBalance();
  const safeToSpend = getSafeToSpend();
  const isPositive = totalBalance >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-blue-100 text-sm mb-2">Total Balance</p>
            <div className="flex items-center space-x-3">
              {isBalanceVisible ? (
                <motion.h2 
                  className="text-3xl font-bold"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                >
                  {isPositive ? '' : '-'}{formatCurrency(Math.abs(totalBalance))}
                </motion.h2>
              ) : (
                <h2 className="text-3xl font-bold">••••••</h2>
              )}
              <button
                onClick={() => setIsBalanceVisible(!isBalanceVisible)}
                className="text-blue-200 hover:text-white transition-colors"
              >
                {isBalanceVisible ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          
          <div className={`p-2 rounded-full ${isPositive ? 'bg-green-500' : 'bg-red-500'} bg-opacity-20`}>
            {isPositive ? (
              <TrendingUp className="text-green-300" size={20} />
            ) : (
              <TrendingDown className="text-red-300" size={20} />
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-blue-100 text-sm">Safe to spend</span>
            <span className="text-white font-semibold">
              {isBalanceVisible ? formatCurrency(safeToSpend) : '••••'}
            </span>
          </div>
          
          <div className="w-full bg-blue-500 bg-opacity-30 rounded-full h-2">
            <motion.div
              className="bg-white rounded-full h-2"
              initial={{ width: 0 }}
              animate={{ width: `${totalBalance > 0 ? Math.min((safeToSpend / totalBalance) * 100, 100) : 0}%` }}
              transition={{ duration: 0.8, delay: 0.2 }}
            />
          </div>
        </div>
      </Card>
    </motion.div>
  );
};