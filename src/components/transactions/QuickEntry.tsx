import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAppStore } from '../../store/appStore';
import { formatCurrency } from '../../utils/currency';

interface QuickEntryProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ParsedTransaction {
  amount: number;
  categoryId: string;
  description: string;
  confidence: number;
}

export const QuickEntry: React.FC<QuickEntryProps> = ({ isOpen, onClose }) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { categories, accounts, addTransaction, transactions } = useAppStore();

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
        if (event.results.length > 0 && event.results[0].length > 0) {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
        }
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Generate suggestions based on input and history
  useEffect(() => {
    if (input.length > 0) {
      const recentTransactions = transactions
        .filter(t => t.type === 'expense')
        .slice(0, 10);

      const matchingSuggestions = recentTransactions
        .filter(t => {
          const category = categories.find(c => c.id === t.categoryId);
          return category?.name.toLowerCase().includes(input.toLowerCase()) ||
                 t.description?.toLowerCase().includes(input.toLowerCase());
        })
        .map(t => {
          const category = categories.find(c => c.id === t.categoryId);
          return `Spent ${formatCurrency(t.amount)} on ${category?.name || 'misc'}${t.description ? ` - ${t.description}` : ''}`;
        })
        .slice(0, 3);

      setSuggestions(matchingSuggestions);
    } else {
      setSuggestions([]);
    }
  }, [input, transactions, categories]);

  const parseTransaction = (text: string): ParsedTransaction | null => {
    // Simple parsing logic for "Spent X on Y" or "X for Y"
    const patterns = [
      { regex: /spent\s+(\d+(?:\.\d{2})?)\s+(?:on|for)\s+(.+)/i, amountIndex: 1, descIndex: 2 },
      { regex: /(\d+(?:\.\d{2})?)\s+(?:on|for)\s+(.+)/i, amountIndex: 1, descIndex: 2 },
      { regex: /(.+)\s+(\d+(?:\.\d{2})?)/i, amountIndex: 2, descIndex: 1 },
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern.regex);
      if (match) {
        const amount = parseFloat(match[pattern.amountIndex]);
        const description = match[pattern.descIndex];

        if (!isNaN(amount) && description) {
          // Find matching category
          const category = categories.find(c =>
            description.toLowerCase().includes(c.name.toLowerCase()) ||
            c.name.toLowerCase().includes(description.toLowerCase())
          );

          return {
            amount,
            categoryId: category?.id || categories.find(c => c.name === 'Food')?.id || categories[0].id,
            description: description.trim(),
            confidence: category ? 0.9 : 0.5
          };
        }
      }
    }

    return null;
  };

  const handleSubmit = () => {
    const parsed = parseTransaction(input);
    if (parsed && accounts.length > 0) {
      addTransaction({
        amount: parsed.amount,
        type: 'expense',
        categoryId: parsed.categoryId,
        accountId: accounts[0].id, // Use first account
        description: parsed.description,
        date: new Date().toISOString().split('T')[0],
        isRecurring: false
      });

      setInput('');
      onClose();
    }
  };

  const handleVoiceInput = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    setSuggestions([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && input.trim()) {
      handleSubmit();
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
          className="relative bg-white rounded-t-3xl w-full max-w-md overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Quick Entry</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {/* Input */}
            <div className="relative">
              <Input
                ref={inputRef}
                type="text"
                placeholder="Say 'Spent 5000 on transport' or 'Lunch 12000'"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pr-20"
                autoFocus
              />

              {/* Voice Button */}
              <button
                onClick={handleVoiceInput}
                className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full transition-colors ${
                  isListening
                    ? 'bg-red-100 text-red-600 animate-pulse'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                disabled={!recognitionRef.current}
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            </div>

            {/* Suggestions */}
            <AnimatePresence>
              {suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  <p className="text-sm text-gray-600">Recent similar entries:</p>
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                      <span className="text-sm text-gray-700">{suggestion}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Preview */}
            {input && (
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-800">
                  {(() => {
                    const parsed = parseTransaction(input);
                    if (parsed) {
                      const category = categories.find(c => c.id === parsed.categoryId);
                      return `Add expense: ${formatCurrency(parsed.amount)} for ${category?.name || 'misc'}`;
                    }
                    return 'Enter something like "Spent 5000 on transport"';
                  })()}
                </p>
              </div>
            )}

            {/* Submit */}
            <Button
              onClick={handleSubmit}
              className="w-full"
              disabled={!input.trim() || !parseTransaction(input)}
            >
              <Send size={16} className="mr-2" />
              Add Expense
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};