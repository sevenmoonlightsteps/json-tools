interface Props {
  label: string;
  content: string;
  filename?: string;
  error?: string;
  mono?: boolean;
}

export function OutputPanel({ label, content, filename, error, mono = true }: Props) {
  function copyToClipboard() {
    navigator.clipboard.writeText(content).catch(() => {});
  }

  function download() {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename ?? 'output.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col h-full gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
        {!error && content && (
          <div className="flex gap-1">
            <button
              onClick={copyToClipboard}
              className="text-xs px-2 py-0.5 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600"
            >
              Copy
            </button>
            <button
              onClick={download}
              className="text-xs px-2 py-0.5 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600"
            >
              Download
            </button>
          </div>
        )}
      </div>
      {error ? (
        <div className="flex-1 rounded border border-red-800 bg-red-950 p-3 text-sm text-red-300 overflow-auto">
          {error}
        </div>
      ) : (
        <pre className={[
          'flex-1 rounded border border-gray-700 bg-gray-900',
          'p-3 text-sm overflow-auto whitespace-pre-wrap break-words',
          mono ? 'font-mono' : 'font-sans',
          content ? 'text-gray-100' : 'text-gray-600',
        ].join(' ')}>
          {content || '(empty)'}
        </pre>
      )}
    </div>
  );
}
