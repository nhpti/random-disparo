import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { ToastState } from '../types';

interface ToastProps {
  toast: ToastState | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;
  const isSuccess = toast.type === 'success';
  return (
    <div
      className={`fixed bottom-5 right-5 z-[10000] px-4 py-3 rounded-xl shadow-xl border flex items-center gap-2.5 text-xs font-bold animate-fade-scale ${
        isSuccess
          ? 'bg-white border-emerald-200 text-emerald-700'
          : 'bg-white border-rose-200 text-rose-700'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
      ) : (
        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
      )}
      <span>{toast.message}</span>
    </div>
  );
}
