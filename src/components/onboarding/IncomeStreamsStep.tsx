import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Plus, Trash2, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { IncomeStream } from '../../types';

const frequencies = [
  { value: 'weekly', label: 'Weekly', description: 'Every week' },
  { value: 'monthly', label: 'Monthly', description: 'Every month' },
  { value: 'yearly', label: 'Yearly', description: 'Every year' },
  { value: 'irregular', label: 'Irregular', description: 'Unpredictable timing' },
];

const confidenceLevels = [
  { value: 'high', label: 'High', description: 'Very reliable', color: 'text-green-600 bg-green-50' },
  { value: 'medium', label: 'Medium', description: 'Usually comes through', color: 'text-yellow-600 bg-yellow-50' },
  { value: 'low', label: 'Low', description: 'Uncertain income', color: 'text-red-600 bg-red-50' },
];

interface IncomeStreamsStepProps {
  currency: string;
  onNext: (incomeStreams: IncomeStream[]) => void;
  initialStreams?: IncomeStream[];
}

export const IncomeStreamsStep: React.FC<IncomeStreamsStepProps> = ({
  currency,
  onNext,
  initialStreams = []
}) => {
  const [streams, setStreams] = useState<IncomeStream[]>(initialStreams);

  const getCurrencySymbol = (code: string) => {
    const symbols: Record<string, string> = {
      USD: '$', EUR: '€', GBP: '£', JPY: '¥', CAD: 'C$', AUD: 'A$'
    };
    return symbols[code] || '$';
  };

  const addStream = () => {
    const newStream: IncomeStream = {
      id: `temp_${Date.now()}`,
      name: '',
      amount: 0,
      frequency: 'monthly',
      confidence: 'high',
      isActive: true
    };
    setStreams([...streams, newStream]);
  };

  const updateStream = (id: string, updates: Partial<IncomeStream>) => {
    setStreams(streams.map(stream =>
      stream.id === id ? { ...stream, ...updates } : stream
    ));
  };

  const deleteStream = (id: string) => {
    setStreams(streams.filter(stream => stream.id !== id));
  };

  const getTotalMonthlyIncome = () => {
    return streams.reduce((total, stream) => {
      if (!stream.isActive) return total;

      let monthlyAmount = stream.amount;
      if (stream.frequency === 'weekly') monthlyAmount *= 4;
      if (stream.frequency === 'yearly') monthlyAmount /= 12;

      const confidenceMultiplier = stream.confidence === 'high' ? 1 :
                                 stream.confidence === 'medium' ? 0.7 : 0.4;

      return total + (monthlyAmount * confidenceMultiplier);
    }, 0);
  };

  const isValid = streams.length > 0 && streams.every(stream =>
    stream.name.trim() && stream.amount > 0
  );

  const handleNext = () => {
    if (isValid) {
      // Convert temp IDs to proper format
      const finalStreams = streams.map((stream, index) => ({
        ...stream,
        id: stream.id.startsWith('temp_') ? `income_${index + 1}` : stream.id
      }));
      onNext(finalStreams);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us about your income</h2>
        <p className="text-gray-600">Add all your income sources with confidence levels</p>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {streams.map((stream, index) => (
            <motion.div
              key={stream.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-4 border border-gray-200 rounded-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900">Income Source {index + 1}</h4>
                <button
                  onClick={() => deleteStream(stream.id)}
                  className="text-red-500 hover:text-red-700 p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <Input
                label="Income name"
                placeholder="e.g., Salary, Freelance, Side hustle"
                value={stream.name}
                onChange={(e) => updateStream(stream.id, { name: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  type="number"
                  label="Amount"
                  placeholder="0"
                  value={stream.amount || ''}
                  onChange={(e) => updateStream(stream.id, { amount: parseFloat(e.target.value) || 0 })}
                  className="text-right"
                />

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Frequency
                  </label>
                  <select
                    value={stream.frequency}
                    onChange={(e) => updateStream(stream.id, { frequency: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {frequencies.map((freq) => (
                      <option key={freq.value} value={freq.value}>
                        {freq.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Confidence Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {confidenceLevels.map((level) => (
                    <button
                      key={level.value}
                      onClick={() => updateStream(stream.id, { confidence: level.value as any })}
                      className={`
                        p-3 rounded-lg border-2 transition-all text-left
                        ${stream.confidence === level.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                        }
                      `}
                    >
                      <div className={`font-medium text-sm ${level.color.split(' ')[0]}`}>
                        {level.label}
                      </div>
                      <div className="text-xs text-gray-500">
                        {level.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {stream.frequency === 'irregular' && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle size={16} className="text-yellow-600" />
                    <span className="text-sm text-yellow-800">
                      Irregular income will be treated with lower confidence in calculations
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        <button
          onClick={addStream}
          className="w-full p-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-gray-400 hover:text-gray-800 transition-colors flex items-center justify-center space-x-2"
        >
          <Plus size={20} />
          <span>Add another income source</span>
        </button>

        {streams.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-blue-50 rounded-xl border border-blue-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-800 font-medium">
                  Expected monthly income
                </p>
                <p className="text-lg font-bold text-blue-900">
                  {getCurrencySymbol(currency)}{getTotalMonthlyIncome().toFixed(0)}
                </p>
              </div>
              <TrendingUp className="text-blue-600" size={24} />
            </div>
            <p className="text-xs text-blue-700 mt-2">
              Based on your confidence levels and frequencies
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