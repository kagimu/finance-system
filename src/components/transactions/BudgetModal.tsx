import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAppStore } from '../../store/appStore';
import { Budget } from '../../types';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  budget?: Budget; // For edit mode
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  budget
}) => {
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);

  const { categories, addBudget, updateBudget } = useAppStore();

  const isEditMode = !!budget;

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (budget) {
        // Edit mode: populate with existing budget data
        setCategoryId(budget.categoryId);
        setAmount(budget.amount.toString());
        setPeriod(budget.period);
        setStartDate(budget.startDate || '');
        setEndDate(budget.endDate || '');
        setIsActive(budget.isActive);
      } else {
        // Add mode: reset form
        setCategoryId(categories[0]?.id || '');
        setAmount('');
        setPeriod('monthly');
        setStartDate('');
        setEndDate('');
        setIsActive(true);
      }
    }
  }, [isOpen, budget, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const numAmount = parseFloat(amount);
    if (!numAmount || !categoryId) return;

    const budgetData = {
      categoryId,
      amount: numAmount,
      period,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      isActive
    };

    if (isEditMode && budget) {
      // Update existing budget
      updateBudget(budget.id, budgetData);
    } else {
      // Add new budget
      addBudget(budgetData);
    }

    onClose();
  };

  const isValid = amount && parseFloat(amount) > 0 && categoryId;

  const getTitle = () => {
    return isEditMode ? 'Edit Budget' : 'Create Budget';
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
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <Input
              type="number"
              label="Budget Amount"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />

            {/* Period */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Period
              </label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as 'weekly' | 'monthly' | 'yearly')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            {/* Start Date (Optional) */}
            <Input
              type="date"
              label="Start Date (Optional)"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />

            {/* End Date (Optional) */}
            <Input
              type="date"
              label="End Date (Optional)"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />

            {/* Active Status */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                Active Budget
              </label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={!isValid}
              className="w-full"
            >
              {isEditMode ? 'Update Budget' : 'Create Budget'}
            </Button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};