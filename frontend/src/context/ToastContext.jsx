import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Portal Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.9, x: 50 }}
              animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85, x: 100, transition: { duration: 0.2 } }}
              layout
              className="pointer-events-auto flex items-start gap-3 w-full p-4 rounded-xl border glass-panel shadow-2xl relative overflow-hidden"
              style={{
                borderColor: 
                  toast.type === 'success' ? 'rgba(16, 185, 129, 0.3)' :
                  toast.type === 'error' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(99, 102, 241, 0.3)',
              }}
            >
              {/* Left Color Indicator strip */}
              <div 
                className="absolute left-0 top-0 bottom-0 w-[4px]"
                style={{
                  backgroundColor: 
                    toast.type === 'success' ? '#10b981' :
                    toast.type === 'error' ? '#ef4444' : '#6366f1'
                }}
              />

              {/* Icon */}
              <div className="flex-shrink-0 mt-0.5">
                {toast.type === 'success' && <CheckCircle className="h-5 w-5 text-emerald-400" />}
                {toast.type === 'error' && <XCircle className="h-5 w-5 text-red-400" />}
                {toast.type === 'info' && <AlertCircle className="h-5 w-5 text-indigo-400" />}
              </div>

              {/* Message */}
              <div className="flex-1 text-sm font-medium text-slate-200 pr-4">
                {toast.message}
              </div>

              {/* Close Button */}
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-200 transition-colors flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider> // Wait, this should be ToastContext.Provider! Let me make sure. Yes.
  );
};

// Wait, the tag must be ToastContext.Provider instead of AuthContext.Provider. Let's fix that!
// I'll make sure the file content uses ToastContext.Provider.
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
