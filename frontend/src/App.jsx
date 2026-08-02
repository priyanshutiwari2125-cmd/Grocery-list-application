import React, { useState } from 'react';
import { GroceryProvider, useGrocery } from './context/GroceryContext';
import Toast from './components/Toast';
import BudgetTracker from './components/BudgetTracker';
import Dashboard from './components/Dashboard';
import GroceryList from './components/GroceryList';
import ShoppingMode from './components/ShoppingMode';
import ItemForm from './components/ItemForm';
import { FiSun, FiMoon, FiGrid, FiList, FiCheckSquare, FiRefreshCw, FiWifiOff, FiLock } from 'react-icons/fi';

const AppContent = () => {
  const {
    theme,
    setTheme,
    activeView,
    setActiveView,
    isOffline,
    isSyncing,
    syncManually,
    items
  } = useGrocery();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editItemId, setEditItemId] = useState(null);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleEditItem = (id) => {
    setEditItemId(id);
    setIsFormOpen(true);
  };

  const handleAddNewItem = () => {
    setEditItemId(null);
    setIsFormOpen(true);
  };

  // Counts for badge notifications
  const pendingCount = items.filter(item => !item.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50/20 dark:from-slate-950 dark:to-emerald-950/25 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* Header Container */}
      <header className="sticky top-0 z-40 bg-white/75 dark:bg-slate-950/75 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/30 no-print">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent select-none">
              🥦 FreshList
            </span>
          </div>

          {/* Tools & Settings */}
          <div className="flex items-center gap-3">
            {/* Sync & Connection Status */}
            {isOffline ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                <FiWifiOff className="animate-pulse" />
                <span className="hidden sm:inline">Offline</span>
                <button
                  onClick={syncManually}
                  disabled={isSyncing}
                  className="p-0.5 hover:bg-amber-500/20 rounded-md transition-all shrink-0"
                  title="Force Sync"
                >
                  <FiRefreshCw className={`text-xs ${isSyncing ? 'animate-spin' : ''}`} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="hidden sm:inline">Connected</span>
              </div>
            )}

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <FiSun /> : <FiMoon />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6 pb-20">
        
        {/* Navigation Tabs Bar */}
        <div className="flex p-1.5 bg-slate-100/80 dark:bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-200/20 dark:border-slate-800/40 no-print max-w-md">
          {/* Dashboard Tab */}
          <button
            onClick={() => setActiveView('dashboard')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all
              ${
                activeView === 'dashboard'
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-md'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
          >
            <FiGrid />
            <span>Dashboard</span>
          </button>

          {/* List Tab */}
          <button
            onClick={() => setActiveView('list')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all relative
              ${
                activeView === 'list'
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-md'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
          >
            <FiList />
            <span>My List</span>
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-[10px] font-black bg-rose-500 text-white rounded-full scale-90 border border-white dark:border-slate-900">
                {pendingCount}
              </span>
            )}
          </button>

          {/* Shopping Tab */}
          <button
            onClick={() => setActiveView('shopping')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all
              ${
                activeView === 'shopping'
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-md'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
          >
            <FiCheckSquare />
            <span>Shop</span>
          </button>
        </div>

        {/* View Grid Switcher */}
        <div className="grid grid-cols-1 gap-6">
          {/* View Content */}
          {activeView === 'dashboard' && (
            <div className="space-y-6">
              <BudgetTracker />
              <Dashboard />
            </div>
          )}

          {activeView === 'list' && (
            <div className="space-y-6">
              <BudgetTracker />
              <GroceryList onEditItem={handleEditItem} onAddNewItem={handleAddNewItem} />
            </div>
          )}

          {activeView === 'shopping' && (
            <div className="space-y-6">
              <ShoppingMode />
            </div>
          )}
        </div>
      </main>

      {/* Item Form Modal */}
      <ItemForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} editItemId={editItemId} />

      {/* Floating Action Button (Only on List View when not empty) */}
      {activeView === 'list' && items.length > 0 && (
        <button
          onClick={handleAddNewItem}
          className="fixed bottom-6 right-6 z-30 sm:hidden p-4 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl shadow-emerald-500/20 hover:scale-105 transition-all no-print"
          title="Add New Item"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="3"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}

      {/* Toasts */}
      <Toast />
    </div>
  );
};

function App() {
  return (
    <GroceryProvider>
      <AppContent />
    </GroceryProvider>
  );
}

export default App;
