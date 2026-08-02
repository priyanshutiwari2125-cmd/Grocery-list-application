import React from 'react';
import { useGrocery, CATEGORIES } from '../context/GroceryContext';
import { FiShoppingBag, FiCheckSquare, FiClock, FiDollarSign } from 'react-icons/fi';

const Dashboard = () => {
  const { items, budget } = useGrocery();

  // Metrics calculations
  const totalItems = items.length;
  const purchasedItems = items.filter((item) => item.completed).length;
  const pendingItems = totalItems - purchasedItems;
  const progressPercent = totalItems > 0 ? Math.round((purchasedItems / totalItems) * 100) : 0;
  
  const totalCost = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const spentCost = items.filter((item) => item.completed).reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const remainingBudget = budget - spentCost;

  // Group costs by category
  const categoryStats = Object.keys(CATEGORIES).reduce((acc, cat) => {
    acc[cat] = { cost: 0, count: 0 };
    return acc;
  }, {});

  items.forEach((item) => {
    const cost = item.price * item.quantity;
    if (categoryStats[item.category]) {
      categoryStats[item.category].cost += cost;
      categoryStats[item.category].count += 1;
    } else {
      categoryStats[item.category] = { cost, count: 1 };
    }
  });

  // Sort categories by cost descending, filtering out empty ones
  const activeCategories = Object.keys(categoryStats)
    .filter((cat) => categoryStats[cat].count > 0)
    .sort((a, b) => categoryStats[b].cost - categoryStats[a].cost);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Items */}
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-xl shrink-0">
            <FiShoppingBag />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block">
              Total Items
            </span>
            <span className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {totalItems}
            </span>
          </div>
        </div>

        {/* Pending Items */}
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-xl shrink-0">
            <FiClock />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block">
              Pending
            </span>
            <span className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {pendingItems}
            </span>
          </div>
        </div>

        {/* Purchased Items */}
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-xl shrink-0">
            <FiCheckSquare />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block">
              Purchased
            </span>
            <span className="text-xl font-bold text-slate-800 dark:text-slate-100">
              {purchasedItems}
            </span>
          </div>
        </div>

        {/* Money Spent */}
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center text-xl shrink-0">
            <FiDollarSign />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block">
              Total Spent
            </span>
            <span className="text-xl font-bold text-slate-800 dark:text-slate-100">
              ₹{spentCost.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Progress & Quick Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-2">
              Shopping Progress
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              You've purchased {purchasedItems} out of {totalItems} items. Keep going!
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-end">
              <span className="text-4xl font-extrabold text-emerald-500 dark:text-emerald-400">
                {progressPercent}%
              </span>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                Completion Rate
              </span>
            </div>
            <div className="w-full h-4 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 shadow-md shadow-emerald-500/20 transition-all duration-500"
              />
            </div>
          </div>
        </div>

        {/* Quick Budget Summary */}
        <div className="glass-card rounded-3xl p-6 flex flex-col justify-between">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">
            Financial Health
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800/60">
              <span className="text-sm text-slate-500 dark:text-slate-400">Est. Total Cost</span>
              <span className="font-bold text-slate-700 dark:text-slate-300">₹{totalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800/60">
              <span className="text-sm text-slate-500 dark:text-slate-400">Total Spent</span>
              <span className="font-bold text-emerald-500 dark:text-emerald-400">₹{spentCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-slate-500 dark:text-slate-400">Remaining Budget</span>
              <span className={`font-bold ${remainingBudget < 0 ? 'text-rose-500' : 'text-slate-700 dark:text-slate-300'}`}>
                ₹{remainingBudget.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Cost Breakdown */}
      <div className="glass-card rounded-3xl p-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">
          Cost Breakdown by Category
        </h3>
        
        {activeCategories.length === 0 ? (
          <p className="text-sm text-slate-400 dark:text-slate-500 italic py-4 text-center">
            No items in list to display category statistics.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              {activeCategories.map((cat) => {
                const stats = categoryStats[cat];
                const percentage = totalCost > 0 ? Math.round((stats.cost / totalCost) * 100) : 0;
                
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between items-center text-sm font-semibold">
                      <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                        <span>{CATEGORIES[cat].icon}</span>
                        <span>{CATEGORIES[cat].name}</span>
                        <span className="text-xs text-slate-400 font-normal">({stats.count})</span>
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        ₹{stats.cost.toFixed(2)} <span className="text-xs font-normal text-slate-400">({percentage}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${percentage}%` }}
                        className="h-full rounded-full bg-emerald-500/70 dark:bg-emerald-500/50"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Micro visual chart mock representing shares */}
            <div className="hidden md:flex flex-col justify-center items-center p-6 border-l border-slate-100 dark:border-slate-800/60">
              <div className="w-full max-w-[200px] aspect-square rounded-full border-[16px] border-emerald-500/10 flex flex-col justify-center items-center text-center p-4">
                <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
                  ₹{totalCost.toFixed(2)}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Total List Cost
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
