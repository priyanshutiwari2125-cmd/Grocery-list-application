import React, { useState } from 'react';
import { useGrocery, CATEGORIES } from '../context/GroceryContext';
import { FiSearch, FiEdit, FiTrash2, FiStar, FiFileText, FiDownload, FiPrinter, FiPlus } from 'react-icons/fi';
import EmptyState from './EmptyState';

const GroceryList = ({ onEditItem, onAddNewItem }) => {
  const {
    items,
    toggleCompleted,
    toggleFavorite,
    deleteItem,
    clearCompleted,
    clearAll,
    addToast
  } = useGrocery();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All'); // 'All' | 'Pending' | 'Purchased'
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'name' | 'price' | 'priority'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmClearType, setConfirmClearType] = useState(null); // null | 'completed' | 'all'

  // Map priority strings to numeric values for sorting
  const priorityValues = { High: 3, Medium: 2, Low: 1 };

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesPriority = selectedPriority === 'All' || item.priority === selectedPriority;
    const matchesStatus = selectedStatus === 'All' || 
                         (selectedStatus === 'Pending' && !item.completed) || 
                         (selectedStatus === 'Purchased' && item.completed);

    return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
  });

  // Sort items
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'price') {
      const priceA = a.price * a.quantity;
      const priceB = b.price * b.quantity;
      return priceB - priceA; // High price first
    }
    if (sortBy === 'priority') {
      return priorityValues[b.priority] - priorityValues[a.priority]; // High priority first
    }
    // Default: Sort by Date Added (Newest first)
    return new Date(b.addedAt) - new Date(a.addedAt);
  });

  // Export to CSV utility
  const exportCSV = () => {
    if (items.length === 0) {
      addToast('No items to export!', 'error');
      return;
    }
    const headers = ['Name', 'Category', 'Quantity', 'Unit', 'Price', 'Priority', 'Status', 'Notes', 'Date Added'];
    const rows = items.map((item) => [
      item.name,
      item.category,
      item.quantity,
      item.unit,
      item.price,
      item.priority,
      item.completed ? 'Purchased' : 'Pending',
      item.notes || '',
      item.addedAt
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'grocery_list.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Exported list to CSV!', 'success');
  };

  // Trigger browser print
  const triggerPrint = () => {
    window.print();
  };

  const handleDeleteClick = (id) => {
    setConfirmDeleteId(id);
  };

  const handleConfirmDelete = () => {
    if (confirmDeleteId) {
      deleteItem(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  const handleConfirmClear = () => {
    if (confirmClearType === 'completed') {
      clearCompleted();
    } else if (confirmClearType === 'all') {
      clearAll();
    }
    setConfirmClearType(null);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="glass-card rounded-3xl p-5 space-y-4 no-print animate-fade-in">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg" />
            <input
              type="text"
              placeholder="Search items by name or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
            />
          </div>

          {/* Action buttons (CSV, Print, Add) */}
          <div className="flex gap-2 shrink-0">
            <button
              onClick={exportCSV}
              className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-2xl transition-all text-sm font-semibold flex items-center gap-2"
              title="Export CSV"
            >
              <FiDownload className="text-lg" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              onClick={triggerPrint}
              className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-2xl transition-all text-sm font-semibold flex items-center gap-2"
              title="Print List"
            >
              <FiPrinter className="text-lg" />
              <span className="hidden sm:inline">Print / PDF</span>
            </button>
            <button
              onClick={onAddNewItem}
              className="p-3 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-2xl transition-all text-sm font-semibold flex items-center gap-2 shadow-md shadow-emerald-500/10"
            >
              <FiPlus className="text-lg" />
              <span>Add Item</span>
            </button>
          </div>
        </div>

        {/* Filter Badges & Dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {/* Category Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none text-xs"
            >
              <option value="All">All Categories</option>
              {Object.keys(CATEGORIES).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORIES[cat].icon} {CATEGORIES[cat].name}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              Priority
            </label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none text-xs"
            >
              <option value="All">All Priorities</option>
              <option value="High">🔴 High</option>
              <option value="Medium">🟡 Medium</option>
              <option value="Low">🟢 Low</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Purchased">Purchased</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none text-xs"
            >
              <option value="date">Added Date</option>
              <option value="name">Alphabetical</option>
              <option value="price">Total Price</option>
              <option value="priority">Priority</option>
            </select>
          </div>
        </div>

        {/* Clear Actions */}
        {items.length > 0 && (
          <div className="flex gap-2 justify-end pt-2 border-t border-slate-100 dark:border-slate-800/60">
            <button
              onClick={() => setConfirmClearType('completed')}
              disabled={items.filter((i) => i.completed).length === 0}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 disabled:opacity-40 disabled:pointer-events-none transition-all"
            >
              Clear Purchased
            </button>
            <button
              onClick={() => setConfirmClearType('all')}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Printable Area - Hidden on screen, displayed during window.print() */}
      <div className="hidden print-only">
        <div className="print-header">
          <h1 style={{ margin: '0 0 5px 0' }}>Grocery Shopping List</h1>
          <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</p>
        </div>
        <table className="print-table">
          <thead>
            <tr>
              <th style={{ width: '5%' }}>[ ]</th>
              <th style={{ width: '40%' }}>Item Name</th>
              <th style={{ width: '15%' }}>Category</th>
              <th style={{ width: '15%' }}>Quantity</th>
              <th style={{ width: '10%' }}>Est. Cost</th>
              <th style={{ width: '15%' }}>Priority</th>
            </tr>
          </thead>
          <tbody>
            {sortedItems.map((item) => (
              <tr key={item.id}>
                <td>{item.completed ? '[x]' : '[ ]'}</td>
                <td style={{ textDecoration: item.completed ? 'line-through' : 'none' }}>
                  <strong>{item.name}</strong>
                  {item.notes && <p style={{ fontSize: '10px', color: '#666', margin: '3px 0 0 0' }}>{item.notes}</p>}
                </td>
                <td>{item.category}</td>
                <td>{item.quantity} {item.unit}</td>
                <td>₹{(item.price * item.quantity).toFixed(2)}</td>
                <td>{item.priority}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Main List Display Grid */}
      {sortedItems.length === 0 ? (
        <EmptyState
          onAddClick={onAddNewItem}
          title={items.length === 0 ? 'No items added' : 'No items match filter criteria'}
          subtitle={
            items.length === 0
              ? 'Click the button below to start creating your premium shopping checklist.'
              : 'Try refining your search queries or category filters.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
          {sortedItems.map((item) => {
            const cat = CATEGORIES[item.category] || CATEGORIES.Others;
            const itemTotal = item.price * item.quantity;
            
            return (
              <div
                key={item.id}
                className={`glass-card rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between hover:scale-[1.01] hover:shadow-md
                  ${
                    item.completed
                      ? 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800/30 opacity-75'
                      : 'border-white/20 dark:border-slate-800'
                  }`}
              >
                <div className="flex gap-4 items-start">
                  {/* Large Custom Checkbox */}
                  <label className="relative flex items-center justify-center w-6 h-6 rounded-lg border-2 border-emerald-500/40 dark:border-emerald-500/20 cursor-pointer shrink-0 mt-1 hover:border-emerald-500 select-none">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleCompleted(item.id)}
                      className="peer absolute opacity-0 w-0 h-0"
                    />
                    <div className="w-full h-full rounded-md peer-checked:bg-emerald-500 peer-checked:border-emerald-500 flex items-center justify-center transition-all">
                      {item.completed && (
                        <svg
                          className="w-3.5 h-3.5 text-white"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                  </label>

                  {/* Item Content details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cat.color}`}>
                        {cat.icon} {cat.name}
                      </span>
                      
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold
                          ${
                            item.priority === 'High'
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/15'
                              : item.priority === 'Medium'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/15'
                              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/15'
                          }`}
                      >
                        {item.priority}
                      </span>
                    </div>

                    <h4
                      className={`text-base font-bold text-slate-800 dark:text-slate-100 truncate ${
                        item.completed ? 'line-through text-slate-400 dark:text-slate-500 font-normal' : ''
                      }`}
                    >
                      {item.name}
                    </h4>

                    {item.notes && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 leading-relaxed line-clamp-2">
                        {item.notes}
                      </p>
                    )}

                    {item.completed && item.completedAt && (
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        Checked: {new Date(item.completedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer Metrics & Actions */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 mt-4 pt-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {item.quantity} {item.unit}
                    </span>{' '}
                    × ₹{item.price.toFixed(2)}
                    <span className="block text-sm font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">
                      Total: ₹{itemTotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-1.5">
                    {/* Favorite */}
                    <button
                      onClick={() => toggleFavorite(item.id)}
                      className={`p-2 rounded-xl border border-slate-100 dark:border-slate-800 transition-colors
                        ${
                          item.favorite
                            ? 'text-yellow-500 hover:text-yellow-600 dark:text-yellow-400 bg-yellow-500/5'
                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                        }`}
                      title={item.favorite ? 'Remove star' : 'Star item'}
                    >
                      <FiStar className={item.favorite ? 'fill-yellow-500 dark:fill-yellow-400' : ''} />
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => onEditItem(item.id)}
                      className="p-2 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
                      title="Edit Item"
                    >
                      <FiEdit />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteClick(item.id)}
                      className="p-2 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-rose-500 dark:hover:text-rose-500 transition-colors"
                      title="Delete Item"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in no-print">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-950 p-6 border border-slate-100 dark:border-slate-800 shadow-2xl animate-scale-up">
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
              Confirm Delete
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Are you sure you want to permanently delete this item from your shopping list?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 py-2 text-sm font-semibold rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 py-2 text-sm font-semibold rounded-xl text-white bg-rose-500 hover:bg-rose-600 transition-all shadow-md shadow-rose-500/10"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear List Confirmation Modal */}
      {confirmClearType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in no-print">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-950 p-6 border border-slate-100 dark:border-slate-800 shadow-2xl animate-scale-up">
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
              {confirmClearType === 'completed' ? 'Clear Purchased Items' : 'Clear Entire List'}
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              {confirmClearType === 'completed'
                ? 'Are you sure you want to clear all purchased items? This action cannot be undone.'
                : 'Are you sure you want to delete ALL items from your grocery list? This action cannot be undone.'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmClearType(null)}
                className="flex-1 py-2 text-sm font-semibold rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmClear}
                className="flex-1 py-2 text-sm font-semibold rounded-xl text-white bg-rose-500 hover:bg-rose-600 transition-all shadow-md shadow-rose-500/10"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroceryList;
