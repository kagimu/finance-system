import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const frequencies = [
  { value: 'weekly', label: 'Weekly', description: 'Every week' },
  { value: 'monthly', label: 'Monthly', description: 'Every month' },
  { value: 'yearly', label: 'Yearly', description: 'Every year' },
];

interface IncomeStepProps {
  currency: string;
  onNext: (amount: number, frequency: 'weekly' | 'monthly' | 'yearly') => void;
}

export const IncomeStep: React.FC<IncomeStepProps> = ({ currency, onNext }) => {
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');

  const getCurrencySymbol = (code: string) => {
    const symbols: Record<string, string> = {
      USD: '$', EUR: '€', GBP: '£', JPY: '¥', CAD: 'C$', AUD: 'A$'
    };
    return symbols[code] || '$';
  };

  const handleNext = () => {
    const numAmount = parseFloat(amount);
    if (numAmount > 0) {
      onNext(numAmount, frequency);
    }
  };

  const isValid = amount && parseFloat(amount) > 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">What's your income?</h2>
        <p className="text-gray-600">This helps us calculate your safe spending amount</p>
      </div>

      <div className="space-y-4">
        <Input
          type="number"
          label="Income amount"
          placeholder="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="text-right text-xl"
        />

        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            How often do you receive this income?
          </label>
          {frequencies.map((freq) => (
            <motion.button
              key={freq.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFrequency(freq.value as any)}
              className={`
                w-full p-4 rounded-xl border-2 transition-all duration-200 text-left
                ${frequency === freq.value 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <p className="font-medium text-gray-900">{freq.label}</p>
              <p className="text-sm text-gray-500">{freq.description}</p>
            </motion.button>
          ))}
        </div>

        {amount && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-green-50 rounded-xl border border-green-200"
          >
            <p className="text-sm text-green-700">
              That's <span className="font-bold">{getCurrencySymbol(currency)}{amount} {frequency}</span> in income
            </p>
          </motion.div>
        )}
      </div>

      <Button 
        onClick={handleNext} 
        className="w-full"
        disabled={!isValid}
      >
        Continue
      </Button>
    </motion.div>
  );
};