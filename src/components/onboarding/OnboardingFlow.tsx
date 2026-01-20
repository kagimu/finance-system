import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CurrencyStep } from './CurrencyStep';
import { IncomeStreamsStep } from './IncomeStreamsStep';
import { AccountsStep } from './AccountsStep';
import { useAppStore } from '../../store/appStore';
import { useAuthStore } from '../../store/authStore';

export const OnboardingFlow: React.FC = () => {
  const [step, setStep] = useState(1);
  const { onboardingData, setOnboardingData, completeOnboarding } = useAppStore();
  const { updateCurrency } = useAuthStore();

  const handleCurrencyNext = (currency: string) => {
    setOnboardingData({ currency });
    setStep(2);
  };

  const handleIncomeNext = (incomeStreams: any[]) => {
    setOnboardingData({ incomeStreams });
    setStep(3);
  };

  const handleAccountsNext = (accounts: any[]) => {
    setOnboardingData({ accounts });
    completeOnboarding();
    // Update user currency
    if (onboardingData.currency) {
      updateCurrency(onboardingData.currency);
    }
  };

  const progress = (step / 3) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md"
      >
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Step {step} of 3</span>
            <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-blue-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Steps */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <CurrencyStep key="currency" onNext={handleCurrencyNext} />
          )}
          {step === 2 && (
            <IncomeStreamsStep
              key="income"
              currency={onboardingData.currency || 'USD'}
              onNext={handleIncomeNext}
            />
          )}
          {step === 3 && (
            <AccountsStep 
              key="accounts"
              currency={onboardingData.currency || 'USD'}
              onNext={handleAccountsNext} 
            />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};