import React from 'react';
import { useGrocery } from '../context/GroceryContext';
import { FiCheckCircle, FiAlertTriangle, FiInfo, FiX, FiWifiOff } from 'react-icons/fi';

const Toast = () => {
  const { toasts, removeToast } = useGrocery();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full no-print">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300 animate-slide-in
              ${
                isSuccess
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                  : isWarning
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-800 dark:text-amber-300'
                  : isError
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-800 dark:text-rose-300'
                  : 'bg-blue-500/10 border-blue-500/20 text-blue-800 dark:text-blue-300'
              }`}
          >
            <div className="text-xl shrink-0">
              {isSuccess && <FiCheckCircle className="text-emerald-500" />}
              {isWarning && <FiWifiOff className="text-amber-500" />}
              {isError && <FiAlertTriangle className="text-rose-500" />}
              {toast.type === 'info' && <FiInfo className="text-blue-500" />}
            </div>
            
            <p className="text-sm font-medium flex-1">{toast.message}</p>
            
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
            >
              <FiX />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Toast;
