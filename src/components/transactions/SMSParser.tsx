import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, CheckCircle, AlertCircle, Smartphone } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAppStore } from '../../store/appStore';
import { parseMobileMoneySMS, getSMSParserInstructions, ParsedSMS } from '../../utils/smsParser';

interface SMSParserProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SMSParser: React.FC<SMSParserProps> = ({ isOpen, onClose }) => {
  const [smsText, setSmsText] = useState('');
  const [parsedResult, setParsedResult] = useState<ParsedSMS | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { accounts, categories, addTransaction } = useAppStore();

  const handleParse = () => {
    if (!smsText.trim()) {
      setError('Please enter an SMS message');
      return;
    }

    const result = parseMobileMoneySMS(smsText);
    if (result) {
      setParsedResult(result);
      setError(null);
    } else {
      setParsedResult(null);
      setError('Could not parse this SMS. Please check the format and try again.');
    }
  };

  const handleAddTransaction = () => {
    if (!parsedResult || accounts.length === 0) return;

    // Find mobile money account
    const mobileMoneyAccount = accounts.find(acc => acc.type === 'mobile_money') || accounts[0];

    // Determine transaction type and category
    let transactionType: 'income' | 'expense' = 'expense';
    let categoryId = categories.find(c => c.name === 'Transport')?.id || categories[0].id;

    if (parsedResult.type === 'received') {
      transactionType = 'income';
      categoryId = categories.find(c => c.name === 'Salary')?.id || categories[0].id;
    } else if (parsedResult.type === 'airtime') {
      categoryId = categories.find(c => c.name === 'Utilities')?.id || categories[0].id;
    }

    addTransaction({
      amount: parsedResult.amount,
      type: transactionType,
      categoryId,
      accountId: mobileMoneyAccount.id,
      description: parsedResult.recipient
        ? `${parsedResult.type === 'received' ? 'Received from' : 'Sent to'} ${parsedResult.recipient}`
        : `${parsedResult.type === 'airtime' ? 'Airtime purchase' : 'Mobile money transaction'}`,
      date: parsedResult.date,
      isRecurring: false
    });

    // Update account balance if balance info is available
    if (parsedResult.balance !== undefined) {
      // Note: In a real app, you'd want to sync this properly
      // For now, we'll just add the transaction and let the balance update automatically
    }

    setSmsText('');
    setParsedResult(null);
    setError(null);
    onClose();
  };

  const handleClear = () => {
    setSmsText('');
    setParsedResult(null);
    setError(null);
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
            <div className="flex items-center space-x-2">
              <Smartphone size={20} className="text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">Mobile Money SMS</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4 overflow-y-auto">
            {/* Instructions */}
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
              <div className="flex items-start space-x-3">
                <MessageSquare size={16} className="text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-2">How to use:</p>
                  <p className="whitespace-pre-line">{getSMSParserInstructions()}</p>
                </div>
              </div>
            </div>

            {/* SMS Input */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Paste SMS Message
              </label>
              <textarea
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                placeholder="Paste your mobile money SMS here..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
              />
            </div>

            {/* Parse Button */}
            <Button
              onClick={handleParse}
              className="w-full"
              disabled={!smsText.trim()}
            >
              Parse SMS
            </Button>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-red-50 rounded-xl border border-red-200"
                >
                  <div className="flex items-center space-x-2">
                    <AlertCircle size={16} className="text-red-600" />
                    <span className="text-sm text-red-800">{error}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Parsed Result */}
            <AnimatePresence>
              {parsedResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="p-4 bg-green-50 rounded-xl border border-green-200 space-y-3"
                >
                  <div className="flex items-center space-x-2">
                    <CheckCircle size={16} className="text-green-600" />
                    <span className="text-sm font-medium text-green-800">Transaction Detected</span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-medium">UGX {parsedResult.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className="font-medium capitalize">{parsedResult.type}</span>
                    </div>
                    {parsedResult.recipient && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          {parsedResult.type === 'received' ? 'From:' : 'To:'}
                        </span>
                        <span className="font-medium">{parsedResult.recipient}</span>
                      </div>
                    )}
                    {parsedResult.balance && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Balance:</span>
                        <span className="font-medium">UGX {parsedResult.balance.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Provider:</span>
                      <span className="font-medium capitalize">{parsedResult.provider}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <Button
                      onClick={handleAddTransaction}
                      className="flex-1"
                      size="sm"
                    >
                      Add to Finance
                    </Button>
                    <Button
                      onClick={handleClear}
                      variant="outline"
                      size="sm"
                    >
                      Clear
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};