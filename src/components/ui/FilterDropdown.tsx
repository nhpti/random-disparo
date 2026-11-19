import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface FilterDropdownOption {
  value: string;
  label: string;
  color?: string;
}

interface FilterDropdownProps {
  label?: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: FilterDropdownOption[];
  placeholder?: string;
  minWidth?: string;
  align?: 'left' | 'right';
}

export function FilterDropdown({
  label,
  icon,
  value,
  onChange,
  options,
  placeholder = 'Selecione...',
  minWidth = 'min-w-[170px]',
  align = 'left',
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value) || options[0];
  const isFiltered = value !== '' && value !== 'todos' && value !== 'padrao';

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className={`relative ${minWidth}`} ref={containerRef}>
      {label && (
        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
          {label}
        </span>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2 border transition-all cursor-pointer shadow-2xs select-none ${
          isOpen
            ? 'bg-white border-[#004BD4] ring-2 ring-[#004BD4]/15 text-slate-800'
            : isFiltered
            ? 'bg-blue-50/70 border-blue-300 text-[#004BD4] font-semibold'
            : 'bg-white hover:bg-slate-50/80 border-slate-200 text-slate-700'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0 pr-1">
          {icon && <span className="shrink-0 text-slate-400">{icon}</span>}
          {selectedOption?.color && (
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: selectedOption.color }}
            />
          )}
          <span className="truncate">{selectedOption?.label || placeholder}</span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#004BD4]' : 'text-slate-400'
          }`}
        />
      </button>

      {isOpen && (
        <div
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } mt-1.5 min-w-[200px] w-full max-w-[280px] bg-white border border-slate-200/90 rounded-xl shadow-xl z-50 p-1 max-h-60 overflow-y-auto no-scrollbar animate-dropdown select-none`}
        >
          <div className="space-y-0.5">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 text-left text-xs rounded-lg flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-blue-50/80 text-[#004BD4] font-bold'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {opt.color && (
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: opt.color }}
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#004BD4] stroke-[2.5] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
