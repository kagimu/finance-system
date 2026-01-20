import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownLeft, ArrowRightLeft, MessageSquare, type LucideIcon } from 'lucide-react';
import { Card } from '../ui/Card';

interface QuickAction {
  id: string;
  label: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  onClick: () => void;
}

interface QuickActionsProps {
  onAddIncome: () => void;
  onAddExpense: () => void;
  onAddTransfer: () => void;
  onSMSParser?: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onAddIncome,
  onAddExpense,
  onAddTransfer,
  onSMSParser
}) => {
  const actions: QuickAction[] = [
    {
      id: 'income',
      label: 'Add Income',
      icon: ArrowDownLeft,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      onClick: onAddIncome,
    },
    {
      id: 'expense',
      label: 'Add Expense',
      icon: ArrowUpRight,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      onClick: onAddExpense,
    },
    {
      id: 'transfer',
      label: 'Transfer',
      icon: ArrowRightLeft,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      onClick: onAddTransfer,
    },
    ...(onSMSParser ? [{
      id: 'sms',
      label: 'Parse SMS',
      icon: MessageSquare,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      onClick: onSMSParser,
    }] : []),
  ];

  return (
    <div className={`grid gap-3 ${actions.length === 4 ? 'grid-cols-2' : 'grid-cols-3'}`}>
      {actions.map((action, index) => {
        const Icon = action.icon;
        return (
          <motion.div
            key={action.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card 
              hoverable
              onClick={action.onClick}
              className="text-center p-4"
            >
              <div className={`w-12 h-12 ${action.bgColor} ${action.color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-sm font-medium text-gray-700">{action.label}</p>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};