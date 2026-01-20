import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Plus, Trash2, Wallet, Building2, Smartphone, PiggyBank } from 'lucide-react';
import type { Account } from '../../types';

const accountTypes = [
  { value: 'cash', label: 'Cash', icon: Wallet },
  { value: 'bank', label: 'Bank Account', icon: Building2 },
  { value: 'mobile_money', label: 'Mobile Money', icon: Smartphone },
  { value: 'savings', label: 'Savings', icon: PiggyBank },
] as const;

interface AccountsStepProps {
  currency: string;
  onNext: (accounts: Array<{ name: string; type: Account['type']; balance: number }>) => void;
}

export const AccountsStep: React.FC<AccountsStepProps> = ({ currency, onNext }) => {
  const [accounts, setAccounts] = useState([
    { name: 'Main Wallet', type: 'cash' as Account['type'], balance: '' }
  ]);

  const getCurrencySymbol = (code: string) => {
    const symbols: Record<string, string> = {
      USD: '$', EUR: '€', GBP: '£', JPY: '¥', CAD: 'C$', AUD: 'A$'
    };
    return symbols[code] || '$';
  };

  const addAccount = () => {
    setAccounts([...accounts, { name: '', type: 'bank', balance: '' }]);
  };

  const removeAccount = (index: number) => {
    if (accounts.length > 1) {
      setAccounts(accounts.filter((_, i) => i !== index));
    }
  };

  const updateAccount = (index: number, field: string, value: string) => {
    setAccounts(accounts.map((acc, i) => 
      i === index ? { ...acc, [field]: value } : acc
    ));
  };

  const handleNext = () => {
    const validAccounts = accounts.filter(acc => 
      acc.name.trim() && acc.balance && parseFloat(acc.balance) >= 0
    ).map(acc => ({
      name: acc.name,
      type: acc.type,
      balance: parseFloat(acc.balance)
    }));

    if (validAccounts.length > 0) {
      onNext(validAccounts);
    }
  };

  const isValid = accounts.some(acc => 
    acc.name.trim() && acc.balance && parseFloat(acc.balance) >= 0
  );

  const totalBalance = accounts.reduce((sum, acc) => {
    return sum + (parseFloat(acc.balance) || 0);
  }, 0);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Add your accounts</h2>
        <p className="text-gray-600">Where do you keep your money?</p>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {accounts.map((account, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-4 border border-gray-200 rounded-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900">
                  Account {index + 1}
                </h3>
                {accounts.length > 1 && (
                  <button
                    onClick={() => removeAccount(index)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <Input
                placeholder="Account name (e.g., Main Wallet)"
                value={account.name}
                onChange={(e) => updateAccount(index, 'name', e.target.value)}
              />

              <div className="grid grid-cols-2 gap-3">
                {accountTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.value}
                      onClick={() => updateAccount(index, 'type', type.value)}
                      className={`
                        p-3 rounded-xl border-2 transition-all duration-200 flex flex-col items-center space-y-2
                        ${account.type === type.value 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                        }
                      `}
                    >
                      <Icon size={20} className={account.type === type.value ? 'text-blue-600' : 'text-gray-500'} />
                      <span className="text-xs text-center">{type.label}</span>
                    </button>
                  );
                })}
              </div>

              <Input
                type="number"
                placeholder="Current balance"
                value={account.balance}
                onChange={(e) => updateAccount(index, 'balance', e.target.value)}
                className="text-right"
              />
            </motion.div>
          ))}
        </AnimatePresence>

        <Button
          variant="outline"
          onClick={addAccount}
          className="w-full flex items-center justify-center space-x-2"
        >
          <Plus size={20} />
          <span>Add another account</span>
        </Button>

        {totalBalance > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-blue-50 rounded-xl border border-blue-200"
          >
            <p className="text-sm text-blue-700">
              Total balance: <span className="font-bold">{getCurrencySymbol(currency)}{totalBalance.toFixed(2)}</span>
            </p>
          </motion.div>
        )}
      </div>

      <Button 
        onClick={handleNext} 
        className="w-full"
        disabled={!isValid}
      >
        Complete Setup
      </Button>
    </motion.div>
  );
};