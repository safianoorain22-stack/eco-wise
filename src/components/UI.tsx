import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, AlertCircle, Check } from 'lucide-react';

// Reusable Button with standard transitions & keyboard accessibility
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  icon?: React.ReactNode;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  loading,
  className = '',
  ...props
}) => {
  const baseStyle = "inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-eco-500/20 disabled:opacity-50 disabled:pointer-events-none cursor-pointer shadow-xs";
  
  const variants = {
    primary: "bg-eco-600 text-white hover:bg-eco-700",
    secondary: "bg-[#E2F0FD] hover:bg-[#D0E6FA] text-[#24465B] border-none",
    outline: "border border-[#DFECE3] text-[#2E4E3B] hover:bg-[#EEF7F1] bg-[#FAF9F6]",
    ghost: "text-[#2E4E3B] hover:bg-[#EEF7F1]/50 shadow-none",
    danger: "bg-[#FDE8E8] border border-[#F8B4B4] text-[#9B1C1C] hover:bg-[#FBD5D5]"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4.5 py-2.5 text-sm gap-2",
    lg: "px-6 py-3 text-base gap-2.5"
  };

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4 text-current mr-2" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : icon}
      {children}
    </button>
  );
};

// Reusable Input with accessible helper states & error validation styles
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  icon,
  className = '',
  id,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const inputId = id || `input-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="w-full text-left mb-4">
      <label htmlFor={inputId} className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`w-full ${icon ? 'pl-11' : 'pl-4'} pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm transition-all focus:outline-none focus:ring-2
            ${error 
              ? 'border-red-500 focus:ring-red-500/20' 
              : focused 
                ? 'border-eco-500 ring-2 ring-eco-500/10' 
                : 'border-slate-200 dark:border-slate-800'
            } text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 ${className}`}
          {...props}
        />
      </div>
      {error && (
        <div className="flex items-center gap-1.5 mt-1 text-xs text-red-500 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {!error && helperText && (
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{helperText}</p>
      )}
    </div>
  );
};

// Reusable Card with elegant gradients & light/dark modes support
interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
  hoverEffect = true,
  glow = false
}) => {
  return (
    <div
      onClick={onClick}
      className={`glass-panel p-6 rounded-xl border border-slate-200 dark:border-slate-800 transition-colors duration-150 relative overflow-hidden ${onClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/40' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

// Badge Component with custom sizes & colors
export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'info' | 'neutral' | 'danger';
}> = ({ children, variant = 'neutral' }) => {
  const styles = {
    success: 'bg-eco-50 text-eco-700 border border-eco-100 dark:bg-eco-950/20 dark:text-eco-400 dark:border-eco-900/30',
    warning: 'bg-amber-50 text-amber-700 border border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30',
    info: 'bg-sky-50 text-sky-700 border border-sky-100 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-900/30',
    danger: 'bg-red-50 text-red-700 border border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-750'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold tracking-tight ${styles[variant]}`}>
      {children}
    </span>
  );
};

// Toggle Switch component
export const Toggle: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}> = ({ checked, onChange, label }) => {
  return (
    <label className="inline-flex items-center justify-between w-full cursor-pointer py-1.5">
      {label && <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>}
      <div 
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 ${checked ? 'bg-eco-600' : 'bg-slate-200 dark:bg-slate-800'}`}
      >
        <span 
          className={`absolute top-0.5 left-0.5 bg-white w-4.5 h-4.5 rounded-full shadow-sm transition-transform duration-200 ${checked ? 'translate-x-4.5' : ''}`}
        />
      </div>
    </label>
  );
};

// Shimmering Skeleton Loader for smooth states and high premium feel
export const SkeletonLoader: React.FC<{
  className?: string;
  variant?: 'card' | 'list' | 'text' | 'circle';
}> = ({ className = '', variant = 'text' }) => {
  const styles = {
    text: 'h-4 w-3/4 rounded-md',
    circle: 'h-12 w-12 rounded-full',
    card: 'h-32 rounded-2xl w-full',
    list: 'h-10 rounded-xl w-full'
  };

  return (
    <div className={`animate-pulse bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 ${styles[variant]} ${className}`} />
  );
};

// Reusable Modal Dialog
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  // Handle keyboard ESC close
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.98, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 10 }}
            transition={{ type: "spring", damping: 30, stiffness: 400 }}
            className="relative bg-white dark:bg-slate-950 rounded-2xl shadow-lg w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-850 z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 dark:border-slate-900">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 font-display">
                {title}
              </h3>
              <button 
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-600 transition"
                aria-label="Close dialogue"
              >
                ✕
              </button>
            </div>

            {/* Content */}
            <div className="px-6 py-5 max-h-[70vh] overflow-y-auto">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// Interactive Tooltip Component
export const Tooltip: React.FC<{
  content: string;
  children: React.ReactNode;
}> = ({ content, children }) => {
  const [show, setShow] = useState(false);

  return (
    <div 
      className="relative inline-block"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-lg whitespace-nowrap z-50 shadow-lg pointer-events-none"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
