import { Toast, ToastClose, ToastDescription, ToastTitle, ToastViewport } from './toast';

export const Toaster = ({ toasts = [], removeToast }) => {
    if (toasts.length === 0) return null;

    return (
        <ToastViewport>
            {toasts.map((toast) => (
                <Toast key={toast.id} variant={toast.variant}>
                    <div className="grid gap-1">
                        {toast.title && <ToastTitle>{toast.title}</ToastTitle>}
                        {toast.description && (
                            <ToastDescription>{toast.description}</ToastDescription>
                        )}
                    </div>
                    <ToastClose onClick={() => removeToast(toast.id)} />
                </Toast>
            ))}
        </ToastViewport>
    );
};

