import React, { useState } from 'react';
import { useGrocery } from '../context/GroceryContext';
import { FiEdit2, FiCheck, FiAlertOctagon, FiTrendingUp } from 'react-icons/fi';

const BudgetTracker = () => {
  const { items, budget, setBudget } = useGrocery();
  const [isEditing, setIsEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget.toString());

  // Calculates estimated cost of all items
  const totalCost = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const remaining = budget - totalCost;
  const isExceeded = totalCost > budget;
  
  // Calculate percentage used
  const percentUsed = budget > 0 ? Math.min((totalCost / budget) * 100, 100) : 0;
  const percentUsedReal = budget > 0 ? (totalCost / budget) * 100 : 0;

  const handleSave = () => {
    const val = parseFloat(tempBudget);
    setBudget(isNaN(val) ? 0 : val);
    setIsEditing(false);
  };

  return (
    <div className="glass-card rounded-3xl p-6 relative overflow-hidden animate-fade-in no-print">
      {/* Decorative gradient glow if budget exceeded */}
      {isExceeded && (
        <div className="absolute inset-0 bg-rose-500/5 dark:bg-rose-500/10 pointer-events-none animate-pulse" />
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
            Shopping Budget Tracker
          </h4>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold text-slate-800 dark:text-slate-200">₹</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={tempBudget}
                  onChange={(e) => setTempBudget(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                  className="w-24 px-2 py-1 text-lg font-bold rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  autoFocus
                />
                <button
                  onClick={handleSave}
                  className="p-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                >
                  <FiCheck className="text-sm" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
                  ₹{budget.toFixed(2)}
                </span>
                <button
                  onClick={() => {
                    setTempBudget(budget.toString());
                    setIsEditing(true);
                  }}
                  className="p-1 text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                  title="Edit Budget"
                >
                  <FiEdit2 className="text-sm" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Highlight Banner */}
        {isExceeded ? (
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 animate-bounce">
            <FiAlertOctagon className="text-lg shrink-0" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Budget Exceeded by ₹{Math.abs(remaining).toFixed(2)}!
            </span>
          </div>
        ) : (
          remaining <= budget * 0.25 && budget > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
              <FiTrendingUp className="text-lg shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Approaching budget limit!
              </span>
            </div>
          )
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>Spent: ₹{totalCost.toFixed(2)}</span>
          <span>{percentUsedReal.toFixed(0)}% Used</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
          <div
            style={{ width: `${percentUsed}%` }}
            className={`h-full rounded-full transition-all duration-500 ${
              isExceeded
                ? 'bg-gradient-to-r from-rose-500 to-red-600 shadow-md shadow-rose-500/20'
                : remaining <= budget * 0.25
                ? 'bg-gradient-to-r from-amber-400 to-amber-500 shadow-md shadow-amber-500/20'
                : 'bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-md shadow-emerald-500/20'
            }`}
          />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/60">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Estimated Total
          </span>
          <span className="text-base font-bold text-slate-700 dark:text-slate-300">
            ₹{totalCost.toFixed(2)}
          </span>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Remaining Budget
          </span>
          <span
            className={`text-base font-bold ${
              remaining < 0 ? 'text-rose-500' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            ₹{remaining.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BudgetTracker;
