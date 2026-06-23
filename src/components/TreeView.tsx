import { useState } from 'react';

interface NodeProps {
  data: unknown;
  label?: string;
  depth?: number;
  defaultExpanded?: boolean;
}

function ValueBadge({ value }: { value: unknown }) {
  if (value === null) return <span className="text-gray-500">null</span>;
  if (typeof value === 'boolean') return <span className="text-purple-400">{String(value)}</span>;
  if (typeof value === 'number') return <span className="text-blue-400">{String(value)}</span>;
  if (typeof value === 'string') return <span className="text-green-400">"{value}"</span>;
  return <span className="text-gray-400">{String(value)}</span>;
}

function TreeNode({ data, label, depth = 0, defaultExpanded = true }: NodeProps) {
  const [open, setOpen] = useState(depth < 2 ? defaultExpanded : false);
  const indent = depth * 16;

  const isObject = data !== null && typeof data === 'object';
  const isArray = Array.isArray(data);

  if (!isObject) {
    return (
      <div className="flex items-center gap-1 py-0.5 hover:bg-gray-800 rounded px-1" style={{ paddingLeft: indent }}>
        {label !== undefined && (
          <span className="text-yellow-400 text-xs">{label}:</span>
        )}
        <ValueBadge value={data} />
      </div>
    );
  }

  const entries = isArray
    ? (data as unknown[]).map((v, i) => [String(i), v] as [string, unknown])
    : Object.entries(data as Record<string, unknown>);

  const preview = isArray
    ? `Array(${entries.length})`
    : `{${entries.slice(0, 3).map(([k]) => k).join(', ')}${entries.length > 3 ? ', …' : ''}}`;

  return (
    <div>
      <div
        className="flex items-center gap-1 py-0.5 hover:bg-gray-800 rounded px-1 cursor-pointer select-none"
        style={{ paddingLeft: indent }}
        onClick={() => setOpen(o => !o)}
      >
        <span className="text-gray-400 text-xs w-3 shrink-0">{open ? '▾' : '▸'}</span>
        {label !== undefined && (
          <span className="text-yellow-400 text-xs">{label}:</span>
        )}
        <span className="text-gray-500 text-xs">{preview}</span>
        <span className="text-xs text-gray-600 ml-1">
          {isArray ? `[${entries.length}]` : `{${entries.length}}`}
        </span>
      </div>
      {open && (
        <div>
          {entries.map(([k, v]) => (
            <TreeNode key={k} data={v} label={k} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

interface TreeViewProps {
  data: unknown;
}

export function TreeView({ data }: TreeViewProps) {
  return (
    <div className="h-full overflow-auto bg-gray-900 rounded border border-gray-700 p-2 text-xs font-mono">
      <TreeNode data={data} defaultExpanded={true} />
    </div>
  );
}
