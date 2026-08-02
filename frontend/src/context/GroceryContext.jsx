import React, { createContext, useContext, useState, useEffect } from 'react';

const GroceryContext = createContext();

const API_BASE_URL = 'http://localhost:8080/api/grocery';

export const CATEGORIES = {
  Vegetables: { name: 'Vegetables', icon: '🥦', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' },
  Fruits: { name: 'Fruits', icon: '🍎', color: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300' },
  Dairy: { name: 'Dairy', icon: '🥛', color: 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300' },
  Bakery: { name: 'Bakery', icon: '🍞', color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300' },
  Snacks: { name: 'Snacks', icon: '🍪', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/50 dark:text-yellow-300' },
  Household: { name: 'Household', icon: '🧴', color: 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300' },
  'Personal Care': { name: 'Personal Care', icon: '🧼', color: 'bg-teal-100 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300' },
  Beverages: { name: 'Beverages', icon: '🥤', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300' },
  Others: { name: 'Others', icon: '📦', color: 'bg-slate-100 text-slate-800 dark:bg-slate-900/50 dark:text-slate-300' }
};

export const GroceryProvider = ({ children }) => {
  // Core states
  const [items, setItems] = useState([]);
  const [budget, setBudgetState] = useState(() => {
    const saved = localStorage.getItem('grocery_budget');
    return saved ? parseFloat(saved) : 200.0;
  });
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('grocery_theme');
    return saved ? saved : 'dark';
  });
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard' | 'list' | 'shopping'
  const [isOffline, setIsOffline] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast Helper
  const addToast = (message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync state with DOM theme class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('grocery_theme', theme);
  }, [theme]);

  // Budget persistence
  const setBudget = (value) => {
    const numeric = parseFloat(value);
    setBudgetState(isNaN(numeric) ? 0 : numeric);
    localStorage.setItem('grocery_budget', isNaN(numeric) ? '0' : numeric.toString());
  };

  // Fetch initial items
  const fetchItems = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('API Response Error');
      const data = await response.json();
      
      // Successfully fetched from server
      setItems(data);
      localStorage.setItem('grocery_items', JSON.stringify(data));
      if (isOffline) {
        setIsOffline(false);
        addToast('Connected to server. Synced successfully!', 'success');
      }
    } catch (error) {
      console.warn('API unavailable, falling back to Local Storage:', error);
      setIsOffline(true);
      const savedItems = localStorage.getItem('grocery_items');
      if (savedItems) {
        setItems(JSON.parse(savedItems));
      }
      addToast('Running in offline mode. Saved to local storage.', 'warning');
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Save changes locally and try API sync
  const saveAndSync = async (newItems, apiCall, successMsg, failMsg) => {
    setItems(newItems);
    localStorage.setItem('grocery_items', JSON.stringify(newItems));

    try {
      const res = await apiCall();
      if (!res.ok) throw new Error('API Action failed');
      
      // If we were offline, try to fetch fresh database state
      if (isOffline) {
        setIsOffline(false);
        addToast('Reconnected to server!', 'success');
      }
      
      // If the API call returns updated item/list, we update our state with it
      try {
        const data = await res.json();
        if (Array.isArray(data)) {
          setItems(data);
          localStorage.setItem('grocery_items', JSON.stringify(data));
        } else if (data && data.id) {
          // Single item update
          setItems((prev) => prev.map((item) => (item.id === data.id ? data : item)));
        }
      } catch (e) {
        // Response may not contain JSON
      }
      if (successMsg) addToast(successMsg, 'success');
    } catch (err) {
      console.warn('API sync failed, operation saved locally:', err);
      if (!isOffline) {
        setIsOffline(true);
        addToast('Server connection lost. Saved locally.', 'warning');
      } else if (failMsg) {
        addToast(failMsg, 'info');
      }
    }
  };

  // Create item
  const addItem = async (itemData) => {
    const newItem = {
      id: Math.random().toString(36).substring(2, 15),
      completed: false,
      favorite: false,
      addedAt: new Date().toISOString(),
      completedAt: null,
      ...itemData
    };

    const newItems = [...items, newItem];
    const apiCall = () => fetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem)
    });

    await saveAndSync(newItems, apiCall, `Added "${newItem.name}"`, `Saved "${newItem.name}" offline`);
  };

  // Edit item
  const editItem = async (id, updatedFields) => {
    const newItems = items.map((item) => (item.id === id ? { ...item, ...updatedFields } : item));
    const targetItem = newItems.find((item) => item.id === id);

    const apiCall = () => fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(targetItem)
    });

    await saveAndSync(newItems, apiCall, `Updated "${targetItem.name}"`, `Updated "${targetItem.name}" offline`);
  };

  // Delete item
  const deleteItem = async (id) => {
    const targetItem = items.find((item) => item.id === id);
    const newItems = items.filter((item) => item.id !== id);

    const apiCall = () => fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE'
    });

    await saveAndSync(newItems, apiCall, `Removed "${targetItem?.name}"`, `Removed "${targetItem?.name}" offline`);
  };

  // Toggle item complete status
  const toggleCompleted = async (id) => {
    const targetItem = items.find((item) => item.id === id);
    if (!targetItem) return;

    const updated = {
      completed: !targetItem.completed,
      completedAt: !targetItem.completed ? new Date().toISOString() : null
    };

    const newItems = items.map((item) => (item.id === id ? { ...item, ...updated } : item));
    const finalItem = newItems.find((item) => item.id === id);

    const apiCall = () => fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(finalItem)
    });

    const statusMsg = updated.completed ? `Purchased "${targetItem.name}"` : `Moved "${targetItem.name}" back to pending`;
    await saveAndSync(newItems, apiCall, statusMsg, statusMsg + ' offline');
  };

  // Toggle favorite status
  const toggleFavorite = async (id) => {
    const targetItem = items.find((item) => item.id === id);
    if (!targetItem) return;

    const updated = { favorite: !targetItem.favorite };
    const newItems = items.map((item) => (item.id === id ? { ...item, ...updated } : item));
    const finalItem = newItems.find((item) => item.id === id);

    const apiCall = () => fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(finalItem)
    });

    const statusMsg = updated.favorite ? `Starred "${targetItem.name}"` : `Unstarred "${targetItem.name}"`;
    await saveAndSync(newItems, apiCall, statusMsg, statusMsg + ' offline');
  };

  // Clear completed items
  const clearCompleted = async () => {
    const completedCount = items.filter((i) => i.completed).length;
    if (completedCount === 0) return;

    const newItems = items.filter((i) => !i.completed);
    const apiCall = () => fetch(`${API_BASE_URL}/completed`, {
      method: 'DELETE'
    });

    await saveAndSync(newItems, apiCall, 'Cleared purchased history', 'Cleared purchased history offline');
  };

  // Clear all items
  const clearAll = async () => {
    if (items.length === 0) return;

    const newItems = [];
    const apiCall = () => fetch(`${API_BASE_URL}/all`, {
      method: 'DELETE'
    });

    await saveAndSync(newItems, apiCall, 'Cleared all items', 'Cleared all items offline');
  };

  // Synchronize manually
  const syncManually = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch(`${API_BASE_URL}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(items)
      });
      if (!response.ok) throw new Error('Sync failed');
      const data = await response.json();
      setItems(data);
      localStorage.setItem('grocery_items', JSON.stringify(data));
      setIsOffline(false);
      addToast('Synced local data with server!', 'success');
    } catch (error) {
      console.error('Manual sync failed:', error);
      addToast('Sync failed. Check if Java server is running.', 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <GroceryContext.Provider
      value={{
        items,
        budget,
        theme,
        activeView,
        isOffline,
        isSyncing,
        toasts,
        setBudget,
        setTheme,
        setActiveView,
        addItem,
        editItem,
        deleteItem,
        toggleCompleted,
        toggleFavorite,
        clearCompleted,
        clearAll,
        addToast,
        removeToast,
        syncManually,
        refreshItems: fetchItems
      }}
    >
      {children}
    </GroceryContext.Provider>
  );
};

export const useGrocery = () => {
  const context = useContext(GroceryContext);
  if (!context) {
    throw new Error('useGrocery must be used within a GroceryProvider');
  }
  return context;
};
