import React from 'react';
import { FiPlus } from 'react-icons/fi';

const EmptyState = ({ onAddClick, title, subtitle }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center glass-card rounded-3xl min-h-[350px] animate-fade-in">
      <div className="relative mb-6">
        {/* Decorative background glow */}
        <div className="absolute inset-0 bg-emerald-400/20 dark:bg-emerald-500/10 rounded-full filter blur-xl animate-pulse" />
        
        {/* Stylized Shopping Bag SVG */}
        <svg
          className="relative w-36 h-36 text-emerald-500/80 dark:text-emerald-400/80"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M30 40H70V75C70 80.5228 65.5228 85 60 85H40C34.4772 85 30 80.5228 30 75V40Z"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M38 40C38 30 42 20 50 20C58 20 62 30 62 40"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="58" r="4" fill="currentColor" />
          <path
            d="M42 66C45 68 48 69 50 69C52 69 55 68 58 66"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">
        {title || 'Your list is empty'}
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">
        {subtitle || 'Start adding items to compile your market list and manage your shopping budget.'}
      </p>

      {onAddClick && (
        <button
          onClick={onAddClick}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-xl font-medium shadow-md shadow-emerald-500/20 transition-all hover:scale-102 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
        >
          <FiPlus className="text-lg" />
          Add First Item
        </button>
      )}
    </div>
  );
};

export default EmptyState;
