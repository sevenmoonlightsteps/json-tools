import { useRef } from 'react';
import type { ValidationResult } from '../lib/validate';

interface Props {
  value: string;
  onChange: (v: string) => void;
  validation: ValidationResult | null;
  placeholder?: string;
  label?: string;
  readOnly?: boolean;
  onFileUpload?: (text: string) => void;
}

export function JsonEditor({ value, onChange, validation, placeholder, label, readOnly, onFileUpload }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => onFileUpload?.((ev.target?.result as string) ?? '');
    reader.readAsText(file);
    e.target.value = '';
  }

  const errorLine = validation && !validation.valid && validation.line != null
    ? ` (line ${validation.line}${validation.col != null ? `, col ${validation.col}` : ''})`
    : '';

  return (
    <div className="flex flex-col h-full gap-1">
      {label && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
          {onFileUpload && (
            <>
              <button
                onClick={() => fileRef.current?.click()}
                className="text-xs px-2 py-0.5 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600"
              >
                Upload file
              </button>
              <input ref={fileRef} type="file" accept=".json,.txt,.csv,.yaml,.yml" className="hidden" onChange={handleFile} />
            </>
          )}
        </div>
      )}
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        readOnly={readOnly}
        placeholder={placeholder ?? ''}
        spellCheck={false}
        className={[
          'flex-1 w-full bg-gray-900 text-gray-100 font-mono text-sm',
          'p-3 rounded border resize-none outline-none',
          'placeholder-gray-600',
          validation
            ? validation.valid
              ? 'border-green-700 focus:border-green-500'
              : 'border-red-700 focus:border-red-500'
            : 'border-gray-700 focus:border-gray-500',
        ].join(' ')}
      />
      {validation && !validation.valid && (
        <div className="text-xs text-red-400 bg-red-950 border border-red-800 rounded px-2 py-1 break-words">
          {validation.error}{errorLine}
        </div>
      )}
      {validation && validation.valid && (
        <div className="text-xs text-green-500">Valid JSON</div>
      )}
    </div>
  );
}
