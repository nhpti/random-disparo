import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { getStatusMeta, STATUS_TELEFONE } from '../../config/status';
import type { StatusTelefone } from '../../types';

interface StatusDropdownProps {
  value: StatusTelefone | string | null | undefined;
  onChange: (val: StatusTelefone) => void;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function StatusDropdown({
  value,
  onChange,
  size = 'sm',
  disabled = false,
}: StatusDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = getStatusMeta(value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  if (disabled) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${selected.badgeClasses}`}
      >
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: selected.dotColor }}
        />
        {selected.label}
      </span>
    );
  }

  const triggerClasses =
    size === 'md'
      ? `w-full h-[42px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer select-none ${
          isOpen
            ? 'bg-white border-[#004BD4] ring-2 ring-[#004BD4]/15'
            : 'bg-white hover:bg-slate-50 border-slate-200'
        }`
      : `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer select-none ${selected.badgeClasses} ${
          isOpen ? 'ring-2 ring-[#004BD4]/20' : ''
        }`;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={triggerClasses}
        title="Alterar status operacional"
      >
        {size === 'md' ? (
          <>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${selected.badgeClasses}`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: selected.dotColor }}
              />
              {selected.label}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                isOpen ? 'rotate-180 text-[#004BD4]' : 'text-slate-400'
              }`}
            />
          </>
        ) : (
          <>
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: selected.dotColor }}
            />
            <span>{selected.label}</span>
            <ChevronDown
              className={`w-3 h-3 shrink-0 opacity-75 transition-transform duration-150 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1.5 space-y-0.5 animate-dropdown select-none">
          {STATUS_TELEFONE.map((opt) => {
            const isSelected = opt.value === selected.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-blue-50/70 text-[#004BD4] font-bold'
                    : 'text-slate-700 hover:bg-slate-50 font-semibold'
                }`}
              >
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${opt.badgeClasses}`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: opt.dotColor }}
                  />
                  {opt.label}
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#004BD4] stroke-[2.5] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
