import { useState, useCallback, useMemo } from 'react';
import { Toaster } from '../components/ui/Toaster';
import { ToastContext } from './ToastContextValue';

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const addToast = useCallback((toast) => {
        const id = Date.now() + Math.random();
        const newToast = {
            id,
            duration: toast.duration || 5000,
            ...toast,
        };

        setToasts((prev) => [...prev, newToast]);

        if (newToast.duration > 0) {
            setTimeout(() => {
                setToasts((prev) => prev.filter((toast) => toast.id !== id));
            }, newToast.duration);
        }

        return id;
    }, []);

    const toast = useMemo(() => {
        const toastFn = (options) => {
            return addToast({ variant: 'default', ...options });
        };

        return Object.assign(toastFn, {
            success: (message, options = {}) => {
                return addToast({ 
                    variant: 'success', 
                    title: options.title || 'Success', 
                    description: message, 
                    ...options 
                });
            },
            error: (message, options = {}) => {
                return addToast({ 
                    variant: 'destructive', 
                    title: options.title || 'Error', 
                    description: message, 
                    ...options 
                });
            },
            info: (message, options = {}) => {
                return addToast({ 
                    variant: 'default', 
                    title: options.title || 'Info', 
                    description: message, 
                    ...options 
                });
            },
            warning: (message, options = {}) => {
                return addToast({ 
                    variant: 'default', 
                    title: options.title || 'Warning', 
                    description: message, 
                    ...options 
                });
            }
        });
    }, [addToast]);

    return (
        <ToastContext.Provider value={{ toast, toasts, removeToast }}>
            {children}
            <Toaster toasts={toasts} removeToast={removeToast} />
        </ToastContext.Provider>
    );
};



