import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAppStore } from '../../store/appStore';
import { formatCurrency } from '../../utils/currency';
import { Transaction } from '../../types';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'income' | 'expense' | 'transfer';
  transaction?: Transaction; // For edit mode
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  type,
  transaction
}) => {
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const { categories, accounts, addTransaction, updateTransaction } = useAppStore();

  const isEditMode = !!transaction;

  // Filter categories based on transaction type
  const filteredCategories = categories.filter(category => {
    if (type === 'income') {
      return category.name === 'Salary' || !category.isDefault;
    }
    return category.name !== 'Salary';
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (transaction) {
        // Edit mode: populate with existing transaction data
        setAmount(transaction.amount.toString());
        setCategoryId(transaction.categoryId);
        setAccountId(transaction.accountId);
        setToAccountId(transaction.toAccountId || '');
        setDescription(transaction.description || '');
        setDate(transaction.date);
      } else {
        // Add mode: reset form
        setAmount('');
        setCategoryId(filteredCategories[0]?.id || '');
        setAccountId(accounts[0]?.id || '');
        setToAccountId('');
        setDescription('');
        setDate(new Date().toISOString().split('T')[0]);
      }
    }
  }, [isOpen, transaction, filteredCategories, accounts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const numAmount = parseFloat(amount);
    if (!numAmount || !categoryId || !accountId) return;

    if (isEditMode && transaction) {
      // Update existing transaction
      updateTransaction(transaction.id, {
        amount: numAmount,
        type,
        categoryId,
        accountId,
        toAccountId: type === 'transfer' ? toAccountId : undefined,
        description: description.trim() || undefined,
        date
      });
    } else {
      // Add new transaction
      addTransaction({
        amount: numAmount,
        type,
        categoryId,
        accountId,
        toAccountId: type === 'transfer' ? toAccountId : undefined,
        description: description.trim() || undefined,
        date,
        isRecurring: false
      });
    }

    onClose();
  };

  const isValid = amount && parseFloat(amount) > 0 && categoryId && accountId && 
    (type !== 'transfer' || toAccountId);

  const getTitle = () => {
    const action = isEditMode ? 'Edit' : 'Add';
    switch (type) {
      case 'income': return `${action} Income`;
      case 'expense': return `${action} Expense`;
      case 'transfer': return `${action} Transfer`;
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black bg-opacity-50"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative bg-white rounded-t-3xl w-full max-w-md max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">{getTitle()}</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
            {/* Amount */}
            <Input
              type="number"
              label="Amount"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-right text-xl"
              step="0.01"
              min="0"
              required
            />

            {/* Category */}
            {type !== 'transfer' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Category
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {filteredCategories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setCategoryId(category.id)}
                      className={`
                        p-3 rounded-xl border-2 transition-all duration-200 text-left
                        ${categoryId === category.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                        }
                      `}
                    >
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{category.icon}</span>
                        <span className="text-sm font-medium">{category.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* From Account */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {type === 'transfer' ? 'From Account' : 'Account'}
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Choose account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} ({formatCurrency(account.balance)})
                  </option>
                ))}
              </select>
            </div>

            {/* To Account (for transfers) */}
            {type === 'transfer' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  To Account
                </label>
                <select
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Choose destination</option>
                  {accounts
                    .filter(account => account.id !== accountId)
                    .map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name} ({formatCurrency(account.balance)})
                      </option>
                    ))}
                </select>
              </div>
            )}

            {/* Description */}
            <Input
              label="Description (optional)"
              placeholder={`What was this ${type} for?`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            {/* Date */}
            <Input
              type="date"
              label="Date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />

            {/* Submit */}
            <div className="pt-4">
              <Button
                type="submit"
                className="w-full"
                disabled={!isValid}
              >
                {isEditMode
                  ? (type === 'transfer' ? 'Update Transfer' : `Update ${type}`)
                  : (type === 'transfer' ? 'Transfer Money' : `Add ${type}`)
                }
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};