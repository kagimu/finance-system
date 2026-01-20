import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-md"
      >
        {/* Logo/Brand */}
        <motion.div 
          className="text-center mb-8"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl font-bold">₱</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">PocketWise</h1>
          <p className="text-gray-500 text-sm">Your financial companion</p>
        </motion.div>

        {/* Forms */}
        <AnimatePresence mode="wait">
          {isLogin ? (
            <LoginForm 
              key="login"
              onToggleMode={() => setIsLogin(false)} 
            />
          ) : (
            <RegisterForm 
              key="register"
              onToggleMode={() => setIsLogin(true)} 
            />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};