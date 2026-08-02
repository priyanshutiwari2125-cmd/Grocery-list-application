import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

const GroceryContext = createContext();

export const CATEGORIES = {
  Vegetables: { name: 'Vegetables', icon: '🥦', color: '#10b981', bg: '#e6f4ea' },
  Fruits: { name: 'Fruits', icon: '🍎', color: '#f43f5e', bg: '#fce8e6' },
  Dairy: { name: 'Dairy', icon: '🥛', color: '#0ea5e9', bg: '#e0f2fe' },
  Bakery: { name: 'Bakery', icon: '🍞', color: '#d97706', bg: '#fef3c7' },
  Snacks: { name: 'Snacks', icon: '🍪', color: '#eab308', bg: '#fef9c3' },
  Household: { name: 'Household', icon: '🧴', color: '#a855f7', bg: '#f3e8ff' },
  'Personal Care': { name: 'Personal Care', icon: '🧼', color: '#14b8a6', bg: '#ccfbf1' },
  Beverages: { name: 'Beverages', icon: '🥤', color: '#3b82f6', bg: '#dbeafe' },
  Others: { name: 'Others', icon: '📦', color: '#64748b', bg: '#f1f5f9' }
};

export const GroceryProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [budget, setBudgetState] = useState(200.0);
  const [theme, setTheme] = useState('dark');
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard' | 'list' | 'shopping' | 'settings'
  const [computerIp, setComputerIpState] = useState('');
  const [isOffline, setIsOffline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast Helper
  const addToast = (message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getApiUrl = (ip) => {
    const targetIp = ip || computerIp;
    if (!targetIp || targetIp.trim() === '') return null;
    return `http://${targetIp.trim()}:8080/api/grocery`;
  };

  // Load local configurations on boot
  useEffect(() => {
    const loadState = async () => {
      try {
        const savedItems = await AsyncStorage.getItem('grocery_items');
        if (savedItems) setItems(JSON.parse(savedItems));

        const savedBudget = await AsyncStorage.getItem('grocery_budget');
        if (savedBudget) setBudgetState(parseFloat(savedBudget));

        const savedTheme = await AsyncStorage.getItem('grocery_theme');
        if (savedTheme) setTheme(savedTheme);

        const savedIp = await AsyncStorage.getItem('grocery_ip');
        if (savedIp) {
          setComputerIpState(savedIp);
          testConnectionAndFetch(savedIp);
        } else {
          setIsOffline(true);
        }
      } catch (err) {
        console.error('AsyncStorage load failed:', err);
      }
    };
    loadState();
  }, []);

  const testConnectionAndFetch = async (ip) => {
    const url = getApiUrl(ip);
    if (!url) {
      setIsOffline(true);
      return;
    }
    setIsSyncing(true);
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 4000); // 4s timeout
      
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(id);
      
      if (!response.ok) throw new Error('Server returned error');
      const data = await response.json();
      
      setItems(data);
      await AsyncStorage.setItem('grocery_items', JSON.stringify(data));
      setIsOffline(false);
      addToast('Connected & Synced with Spring Boot backend!', 'success');
    } catch (err) {
      console.warn('Backend sync check failed, operating offline:', err);
      setIsOffline(true);
      // Load offline items
      const savedItems = await AsyncStorage.getItem('grocery_items');
      if (savedItems) setItems(JSON.parse(savedItems));
      addToast('Backend offline. Saved changes locally.', 'warning');
    } finally {
      setIsSyncing(false);
    }
  };

  // Configure IP Address
  const setComputerIp = async (ip) => {
    setComputerIpState(ip);
    await AsyncStorage.setItem('grocery_ip', ip);
    if (ip && ip.trim() !== '') {
      await testConnectionAndFetch(ip);
    } else {
      setIsOffline(true);
      addToast('Switched to purely offline local storage.', 'info');
    }
  };

  // Update Budget
  const setBudget = async (val) => {
    const num = parseFloat(val);
    const finalVal = isNaN(num) ? 0 : num;
    setBudgetState(finalVal);
    await AsyncStorage.setItem('grocery_budget', finalVal.toString());
  };

  // Toggle Theme
  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    await AsyncStorage.setItem('grocery_theme', newTheme);
  };

  // Save changes locally and try syncing to Spring Boot API
  const saveAndSync = async (newItems, apiRequest, successMsg, offlineMsg) => {
    setItems(newItems);
    await AsyncStorage.setItem('grocery_items', JSON.stringify(newItems));

    const url = getApiUrl();
    if (!url || isOffline) {
      if (offlineMsg) addToast(offlineMsg, 'info');
      return;
    }

    try {
      const res = await apiRequest(url);
      if (!res.ok) throw new Error('API Sync Failed');
      
      // Attempt to load fresh server status
      try {
        const data = await res.json();
        if (Array.isArray(data)) {
          setItems(data);
          await AsyncStorage.setItem('grocery_items', JSON.stringify(data));
        } else if (data && data.id) {
          // Single item update
          setItems((prev) => prev.map((item) => (item.id === data.id ? data : item)));
        }
      } catch (e) {
        // No json content response
      }
      if (successMsg) addToast(successMsg, 'success');
    } catch (err) {
      console.warn('Sync failed, items saved locally:', err);
      setIsOffline(true);
      addToast('Lost connection. Saved locally.', 'warning');
    }
  };

  // Add Item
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
    const request = (url) => fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem)
    });

    await saveAndSync(newItems, request, `Added "${newItem.name}"`, `Saved "${newItem.name}" locally`);
  };

  // Edit Item
  const editItem = async (id, updatedFields) => {
    const newItems = items.map((item) => (item.id === id ? { ...item, ...updatedFields } : item));
    const targetItem = newItems.find((item) => item.id === id);

    const request = (url) => fetch(`${url}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(targetItem)
    });

    await saveAndSync(newItems, request, `Updated "${targetItem.name}"`, `Updated "${targetItem.name}" locally`);
  };

  // Delete Item
  const deleteItem = async (id) => {
    const targetItem = items.find((item) => item.id === id);
    const newItems = items.filter((item) => item.id !== id);

    const request = (url) => fetch(`${url}/${id}`, {
      method: 'DELETE'
    });

    await saveAndSync(newItems, request, `Deleted "${targetItem?.name}"`, `Deleted "${targetItem?.name}" locally`);
  };

  // Toggle Complete
  const toggleCompleted = async (id) => {
    const targetItem = items.find((item) => item.id === id);
    if (!targetItem) return;

    const updated = {
      completed: !targetItem.completed,
      completedAt: !targetItem.completed ? new Date().toISOString() : null
    };

    const newItems = items.map((item) => (item.id === id ? { ...item, ...updated } : item));
    const finalItem = newItems.find((item) => item.id === id);

    const request = (url) => fetch(`${url}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(finalItem)
    });

    const msg = updated.completed ? `Purchased "${targetItem.name}"` : `Moved "${targetItem.name}" back to pending`;
    await saveAndSync(newItems, request, msg, msg + ' locally');
  };

  // Toggle Favorite
  const toggleFavorite = async (id) => {
    const targetItem = items.find((item) => item.id === id);
    if (!targetItem) return;

    const updated = { favorite: !targetItem.favorite };
    const newItems = items.map((item) => (item.id === id ? { ...item, ...updated } : item));
    const finalItem = newItems.find((item) => item.id === id);

    const request = (url) => fetch(`${url}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(finalItem)
    });

    const msg = updated.favorite ? `Starred "${targetItem.name}"` : `Unstarred "${targetItem.name}"`;
    await saveAndSync(newItems, request, msg, msg + ' locally');
  };

  // Clear Completed
  const clearCompleted = async () => {
    const newItems = items.filter((i) => !i.completed);
    const request = (url) => fetch(`${url}/completed`, {
      method: 'DELETE'
    });
    await saveAndSync(newItems, request, 'Cleared purchased items', 'Cleared purchased items locally');
  };

  // Clear All
  const clearAll = async () => {
    const newItems = [];
    const request = (url) => fetch(`${url}/all`, {
      method: 'DELETE'
    });
    await saveAndSync(newItems, request, 'Cleared entire list', 'Cleared entire list locally');
  };

  // Manual Sync Button trigger
  const syncManually = async () => {
    const url = getApiUrl();
    if (!url) {
      Alert.alert('Configuration Required', 'Please configure your computer\'s IP address in the Settings tab to synchronize.');
      return;
    }
    setIsSyncing(true);
    try {
      const response = await fetch(`${url}/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(items)
      });
      if (!response.ok) throw new Error('Sync endpoint failed');
      const data = await response.json();
      setItems(data);
      await AsyncStorage.setItem('grocery_items', JSON.stringify(data));
      setIsOffline(false);
      addToast('Synced local list with Spring Boot!', 'success');
    } catch (err) {
      console.error('Manual sync failed:', err);
      Alert.alert('Sync Connection Failed', 'Could not reach the Spring Boot backend. Verify the IP address is correct and both devices are on the same Wi-Fi network.');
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
        computerIp,
        isOffline,
        isSyncing,
        toasts,
        setBudget,
        toggleTheme,
        setActiveView,
        setComputerIp,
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
        refreshConnection: () => testConnectionAndFetch(computerIp)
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
