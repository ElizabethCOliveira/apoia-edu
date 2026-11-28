import React, { useId, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface FieldHelpTipProps {
  label: string;
  explanation: string;
}

export const FieldHelpTip: React.FC<FieldHelpTipProps> = ({ label, explanation }) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <span className="inline-flex items-center relative align-middle ml-1.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Ajuda sobre ${label}`}
        className="inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-500 hover:text-[#2B7DE9] hover:bg-[#E6F0FD] transition-colors cursor-pointer"
      >
        <HelpCircle className="w-4 h-4" aria-hidden="true" />
      </button>
      {open && (
        <span
          id={panelId}
          role="note"
          className="absolute left-0 sm:left-auto sm:right-0 top-7 z-30 w-64 sm:w-72 p-3 rounded-lg bg-[#0B1E3B] text-white text-xs leading-relaxed shadow-lg block text-left font-normal"
        >
          <span className="flex items-start justify-between gap-2">
            <span>{explanation}</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar explicação"
              className="text-slate-300 hover:text-white shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </span>
        </span>
      )}
    </span>
  );
};
