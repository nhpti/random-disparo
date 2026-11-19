import React from 'react';
import { AlertCircle, AlertTriangle, Trash2 } from 'lucide-react';
import { Modal } from './Modal';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description?: React.ReactNode;
  warningNote?: string | React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  isLoading?: boolean;
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  warningNote = 'Esta ação não pode ser desfeita.',
  confirmText = 'Excluir',
  cancelText = 'Cancelar',
  variant = 'danger',
  isLoading = false,
}: ConfirmModalProps) {
  const isDanger = variant === 'danger';
  const isWarning = variant === 'warning';

  const iconBg = isDanger
    ? 'bg-rose-50 border-rose-200 text-rose-600'
    : isWarning
    ? 'bg-amber-50 border-amber-200 text-amber-600'
    : 'bg-blue-50 border-blue-200 text-[#004BD4]';

  const confirmBtnBg = isDanger
    ? 'bg-rose-600 hover:bg-rose-700'
    : isWarning
    ? 'bg-amber-600 hover:bg-amber-700'
    : 'bg-[#004BD4] hover:bg-[#003db3]';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      preventClose={isLoading}
      maxWidth="md"
      showCloseButton={!isLoading}
    >
      <div className="flex items-start gap-4">
        <div
          className={`w-12 h-12 rounded-full border flex items-center justify-center shrink-0 ${iconBg}`}
        >
          {isDanger ? (
            <Trash2 className="w-5 h-5 stroke-[1.8]" />
          ) : isWarning ? (
            <AlertTriangle className="w-5 h-5 stroke-[1.8]" />
          ) : (
            <AlertCircle className="w-5 h-5 stroke-[1.8]" />
          )}
        </div>

        <div className="flex-1 min-w-0 pt-0.5">
          <h3 className="text-base font-bold text-slate-800 leading-snug">{title}</h3>
          {description && (
            <div className="text-sm text-slate-600 mt-1.5 leading-relaxed">{description}</div>
          )}
          {warningNote && (
            <div
              className={`mt-3 flex items-center gap-2 text-xs font-medium ${
                isDanger ? 'text-rose-600' : isWarning ? 'text-amber-700' : 'text-slate-500'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{warningNote}</span>
            </div>
          )}
        </div>
      </div>

      <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-end gap-2.5">
        <button
          type="button"
          disabled={isLoading}
          onClick={onClose}
          className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer disabled:opacity-50 transition-colors"
        >
          {cancelText}
        </button>
        <button
          type="button"
          disabled={isLoading}
          onClick={onConfirm}
          className={`px-5 py-2 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-colors disabled:opacity-50 flex items-center gap-2 ${confirmBtnBg}`}
        >
          {isLoading ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white/60 border-t-white rounded-full animate-spin" />
              <span>Processando...</span>
            </>
          ) : (
            confirmText
          )}
        </button>
      </div>
    </Modal>
  );
}
