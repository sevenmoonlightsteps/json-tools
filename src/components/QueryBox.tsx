import { useState } from 'react';
import { queryJsonPath, queryDotPath } from '../lib/jsonpath';
import { OutputPanel } from './OutputPanel';

interface Props {
  data: unknown;
}

type Mode = 'jsonpath' | 'dotpath';

export function QueryBox({ data }: Props) {
  const [path, setPath] = useState('');
  const [mode, setMode] = useState<Mode>('jsonpath');

  const result = path.trim()
    ? (mode === 'jsonpath' ? queryJsonPath(data, path) : queryDotPath(data, path))
    : { value: data };

  const output = result.error
    ? undefined
    : JSON.stringify(result.value, null, 2);

  const placeholder = mode === 'jsonpath'
    ? '$.store.books[*].title'
    : 'store.books.0.title';

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 uppercase tracking-wider shrink-0">Query</span>
        <div className="flex rounded overflow-hidden border border-gray-700 text-xs shrink-0">
          {(['jsonpath', 'dotpath'] as Mode[]).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={[
                'px-2 py-0.5',
                mode === m ? 'bg-blue-700 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700',
              ].join(' ')}
            >
              {m === 'jsonpath' ? 'JSONPath' : 'Dot-path'}
            </button>
          ))}
        </div>
        <input
          value={path}
          onChange={e => setPath(e.target.value)}
          placeholder={placeholder}
          spellCheck={false}
          className="flex-1 bg-gray-900 text-gray-100 text-sm font-mono px-2 py-1 rounded border border-gray-700 focus:border-gray-500 outline-none placeholder-gray-600"
        />
      </div>
      <div className="flex-1 min-h-0">
        <OutputPanel
          label="Result"
          content={output ?? ''}
          filename="query-result.json"
          error={result.error}
        />
      </div>
    </div>
  );
}
