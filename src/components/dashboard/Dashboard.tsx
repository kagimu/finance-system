import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { BalanceCard } from './BalanceCard';
import { DailySpendCard } from './DailySpendCard';
import { BudgetsCard } from './BudgetsCard';
import { GoalsCard } from './GoalsCard';
import { QuickActions } from './QuickActions';
import { InsightCard } from './InsightCard';
import { RecentTransactions } from './RecentTransactions';
import { TransactionModal } from '../transactions/TransactionModal';
import { QuickEntry } from '../transactions/QuickEntry';
import { SMSParser } from '../transactions/SMSParser';
import { useAppStore } from '../../store/appStore';

export const Dashboard: React.FC = () => {
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isQuickEntryOpen, setIsQuickEntryOpen] = useState(false);
  const [isSMSParserOpen, setIsSMSParserOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<'income' | 'expense' | 'transfer'>('expense');
  const { insights, dismissInsight } = useAppStore();

  const handleOpenTransactionModal = (type: 'income' | 'expense' | 'transfer') => {
    setTransactionType(type);
    setIsTransactionModalOpen(true);
  };

  const activeInsights = insights.filter(insight => !insight.isRead);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Balance Card */}
        <BalanceCard />

        {/* Daily Spend Card */}
        <DailySpendCard />

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <QuickActions
            onAddIncome={() => handleOpenTransactionModal('income')}
            onAddExpense={() => handleOpenTransactionModal('expense')}
            onAddTransfer={() => handleOpenTransactionModal('transfer')}
            onSMSParser={() => setIsSMSParserOpen(true)}
          />
        </motion.div>

        {/* Budgets Card */}
        <BudgetsCard />

        {/* Goals Card */}
        <GoalsCard />

        {/* Insights */}
        <AnimatePresence>
          {activeInsights.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 0.2 }}
              className="space-y-3"
            >
              <h3 className="font-semibold text-gray-900 px-1">Insights</h3>
              {activeInsights.map((insight) => (
                <InsightCard
                  key={insight.id}
                  insight={insight}
                  onDismiss={dismissInsight}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recent Transactions */}
        <RecentTransactions />
      </div>

      {/* Floating Action Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsQuickEntryOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors flex items-center justify-center z-40"
      >
        <Plus size={24} />
      </motion.button>

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        type={transactionType}
      />

      {/* Quick Entry Modal */}
      <QuickEntry
        isOpen={isQuickEntryOpen}
        onClose={() => setIsQuickEntryOpen(false)}
      />

      {/* SMS Parser Modal */}
      <SMSParser
        isOpen={isSMSParserOpen}
        onClose={() => setIsSMSParserOpen(false)}
      />
    </div>
  );
};