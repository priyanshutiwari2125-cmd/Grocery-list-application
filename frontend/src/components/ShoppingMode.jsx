import React, { useState } from 'react';
import { useGrocery, CATEGORIES } from '../context/GroceryContext';
import { FiCheck, FiArrowLeft, FiShoppingCart, FiInfo } from 'react-icons/fi';

const ShoppingMode = () => {
  const { items, toggleCompleted, budget } = useGrocery();
  
  // Keep trace of items being checked off to trigger fading animations
  const [animatingIds, setAnimatingIds] = useState([]);

  // Filters only pending items
  const pendingItems = items.filter((item) => !item.completed);
  const totalCost = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const remaining = budget - totalCost;

  const handleCheck = (id) => {
    // Add to animating list
    setAnimatingIds((prev) => [...prev, id]);

    // Delay the context status toggle so the animation plays out
    setTimeout(() => {
      toggleCompleted(id);
      setAnimatingIds((prev) => prev.filter((itemId) => itemId !== id));
    }, 600); // 600ms matching transition speed
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Shopping Mode Banner Info */}
      <div className="glass-card rounded-3xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-lg shrink-0">
            <FiShoppingCart />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Active Shopping Mode
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Only showing pending items. Tap to mark as purchased.
            </p>
          </div>
        </div>

        {/* Budget Status Widget */}
        <div className="text-right shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Budget Status
          </span>
          <span className={`text-base font-black ${remaining < 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
            ₹{remaining.toFixed(2)} remaining
          </span>
        </div>
      </div>

      {/* Checklist Grid */}
      {pendingItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center glass-card rounded-3xl min-h-[300px]">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-4xl mb-4 animate-bounce">
            🎉
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-1">
            Shopping Complete!
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mb-4">
            You've marked off all items from your shopping checklist. Ready to checkout!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingItems.map((item) => {
            const cat = CATEGORIES[item.category] || CATEGORIES.Others;
            const isAnimating = animatingIds.includes(item.id);

            return (
              <div
                key={item.id}
                onClick={() => !isAnimating && handleCheck(item.id)}
                className={`glass-card rounded-2xl p-6 border border-white/20 dark:border-slate-800 cursor-pointer flex items-center justify-between select-none transition-all duration-300 hover:scale-[1.01] hover:bg-slate-50/50 dark:hover:bg-slate-900/30
                  ${
                    isAnimating
                      ? 'opacity-0 scale-95 translate-x-4 border-emerald-500/30 bg-emerald-500/5 duration-500 pointer-events-none'
                      : ''
                  }`}
              >
                <div className="flex gap-4 items-center min-w-0 pr-4">
                  {/* Extra Large Interactive Check Ring */}
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all shrink-0
                      ${
                        isAnimating
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-500/10 text-transparent'
                      }`}
                  >
                    <FiCheck className="text-lg font-bold" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${cat.color}`}>
                        {cat.icon} {cat.name}
                      </span>
                      {item.priority === 'High' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" title="High Priority" />
                      )}
                    </div>
                    
                    <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 truncate">
                      {item.name}
                    </h4>
                    
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                      Qty: {item.quantity} {item.unit} · Est: ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Optional info helper inside mode */}
                {item.notes && (
                  <div className="text-slate-400 dark:text-slate-600 p-2 text-sm shrink-0" title={item.notes}>
                    <FiInfo />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ShoppingMode;
