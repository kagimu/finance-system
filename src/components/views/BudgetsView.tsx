import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { Budget } from '../../types';
import { BudgetCard } from '../dashboard/BudgetCard.tsx';
import { BudgetModal } from '../transactions/BudgetModal';
import { Button } from '../ui/Button';

const BudgetsView: React.FC = () => {
  const { budgets } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | undefined>(undefined);

  const handleAddBudget = () => {
    setEditingBudget(undefined);
    setIsModalOpen(true);
  };

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBudget(undefined);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Budgets</h1>
        <Button onClick={handleAddBudget} className="flex items-center gap-2">
          <Plus size={16} />
          Add Budget
        </Button>
      </div>

      {budgets.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No budgets set yet</p>
          <Button onClick={handleAddBudget} variant="outline">
            Create Your First Budget
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onEdit={() => handleEditBudget(budget)}
            />
          ))}
        </div>
      )}

      <BudgetModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        budget={editingBudget}
      />
    </div>
  );
};

export default BudgetsView;