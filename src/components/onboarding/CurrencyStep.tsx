import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { Check } from 'lucide-react';

const currencies = [
  { code: 'UGX', symbol: 'UGX', name: 'Uganda Shilling' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
];

interface CurrencyStepProps {
  onNext: (currency: string) => void;
}
export const CurrencyStep: React.FC<CurrencyStepProps> = ({ onNext }) => {

  const [selectedCurrency, setSelectedCurrency] = useState('UGX');

  const handleNext = () => {
    onNext(selectedCurrency);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose your currency</h2>
        <p className="text-gray-600">This will be used for all your transactions</p>
      </div>

      <div className="space-y-3">
        {currencies.map((currency) => (
          <motion.button
            key={currency.code}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedCurrency(currency.code)}
            className={`
              w-full p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between
              ${selectedCurrency === currency.code 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-gray-300'
              }
            `}
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl font-bold">{currency.symbol}</span>
              <div className="text-left">
                <p className="font-medium text-gray-900">{currency.code}</p>
                <p className="text-sm text-gray-500">{currency.name}</p>
              </div>
            </div>
            {selectedCurrency === currency.code && (
              <Check className="text-blue-600" size={20} />
            )}
          </motion.button>
        ))}
      </div>

      <Button onClick={handleNext} className="w-full">
        Continue
      </Button>
    </motion.div>
  );
};