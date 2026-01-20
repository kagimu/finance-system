import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  onClick,
  hoverable = false 
}) => {
  const baseStyles = 'bg-white rounded-2xl shadow-sm border border-gray-100 p-6';
  const hoverStyles = hoverable ? 'hover:shadow-md cursor-pointer' : '';

  if (onClick) {
    return (
      <motion.div
        whileHover={hoverable ? { y: -2 } : {}}
        whileTap={{ scale: 0.98 }}
        className={`${baseStyles} ${hoverStyles} ${className}`}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${baseStyles} ${className}`}>
      {children}
    </div>
  );
};