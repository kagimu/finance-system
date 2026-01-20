import { motion } from 'framer-motion';
import { X, AlertCircle, TrendingUp, Info } from 'lucide-react';
import { Card } from '../ui/Card';
import type { Insight } from '../../types';

interface InsightCardProps {
  insight: Insight;
  onDismiss: (id: string) => void;
}

export const InsightCard: React.FC<InsightCardProps> = ({ insight, onDismiss }) => {
  const getIcon = (type: Insight['type']) => {
    switch (type) {
      case 'spending_spike':
        return TrendingUp;
      case 'category_trend':
        return AlertCircle;
      default:
        return Info;
    }
  };

  const getColor = (type: Insight['type']) => {
    switch (type) {
      case 'spending_spike':
        return 'text-orange-600';
      case 'category_trend':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const getBgColor = (type: Insight['type']) => {
    switch (type) {
      case 'spending_spike':
        return 'bg-orange-50';
      case 'category_trend':
        return 'bg-blue-50';
      default:
        return 'bg-gray-50';
    }
  };

  const Icon = getIcon(insight.type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      layout
    >
      <Card className="relative">
        <button
          onClick={() => onDismiss(insight.id)}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={16} />
        </button>

        <div className="flex items-start space-x-3 pr-6">
          <div className={`p-2 rounded-full ${getBgColor(insight.type)}`}>
            <Icon className={getColor(insight.type)} size={16} />
          </div>
          
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 mb-1">{insight.title}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{insight.message}</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};