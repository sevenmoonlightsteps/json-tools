import { useState, useMemo } from 'react';
import { validateJson, parseJson } from './lib/validate';
import { formatJson, minifyJson } from './lib/format';
import { jsonToCsv, csvToJson } from './lib/csv';
import { jsonToYaml, yamlToJson } from './lib/yaml';
import { JsonEditor } from './components/JsonEditor';
import { OutputPanel } from './components/OutputPanel';
import { TreeView } from './components/TreeView';
import { QueryBox } from './components/QueryBox';
import type { ValidationResult } from './lib/validate';
import './index.css';

type Tab = 'format' | 'convert' | 'query' | 'tree';
type ConvertMode = 'json-csv' | 'csv-json' | 'json-yaml' | 'yaml-json';
type IndentValue = 2 | 4 | 8 | '\t';

const TABS: { id: Tab; label: string }[] = [
  { id: 'format', label: 'Format / Validate' },
  { id: 'convert', label: 'Convert' },
  { id: 'query', label: 'Query' },
  { id: 'tree', label: 'Tree View' },
];

const SAMPLE_JSON = `{
  "name": "json-tools",
  "version": "1.0.0",
  "features": ["format", "convert", "query", "tree"],
  "author": {
    "name": "You",
    "active": true
  },
  "count": 42
}`;

export default function App() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [activeTab, setActiveTab] = useState<Tab>('format');
  const [indent, setIndent] = useState<IndentValue>(2);
  const [convertMode, setConvertMode] = useState<ConvertMode>('json-csv');
  const [convertInput, setConvertInput] = useState('');

  const validation: ValidationResult = useMemo(() => validateJson(input), [input]);

  const parsed = useMemo(() => {
    if (!validation.valid) return null;
    try { return parseJson(input); } catch { return null; }
  }, [input, validation.valid]);

  const formatted = useMemo(() => {
    if (!validation.valid || parsed === null) return '';
    try { return formatJson(parsed, indent); } catch { return ''; }
  }, [parsed, validation.valid, indent]);

  const minified = useMemo(() => {
    if (!validation.valid || parsed === null) return '';
    try { return minifyJson(parsed); } catch { return ''; }
  }, [parsed, validation.valid]);

  const convertResult = useMemo((): { output: string; error?: string } => {
    const src = convertInput.trim() ? convertInput : input;
    try {
      switch (convertMode) {
        case 'json-csv': {
          const val = parseJson(src);
          return { output: jsonToCsv(val) };
        }
        case 'csv-json': {
          const val = csvToJson(src);
          return { output: JSON.stringify(val, null, 2) };
        }
        case 'json-yaml': {
          const val = parseJson(src);
          return { output: jsonToYaml(val) };
        }
        case 'yaml-json': {
          const val = yamlToJson(src);
          return { output: JSON.stringify(val, null, 2) };
        }
      }
    } catch (e) {
      return { output: '', error: (e as Error).message };
    }
  }, [convertMode, convertInput, input]);

  function handleFileUpload(text: string) { setInput(text); }
  function handleConvertFileUpload(text: string) { setConvertInput(text); }

  const CONVERT_MODES: { id: ConvertMode; label: string; outputFilename: string }[] = [
    { id: 'json-csv',  label: 'JSON -> CSV',  outputFilename: 'output.csv'  },
    { id: 'csv-json',  label: 'CSV -> JSON',  outputFilename: 'output.json' },
    { id: 'json-yaml', label: 'JSON -> YAML', outputFilename: 'output.yaml' },
    { id: 'yaml-json', label: 'YAML -> JSON', outputFilename: 'output.json' },
  ];

  const currentConvert = CONVERT_MODES.find(m => m.id === convertMode)!;
  const isConvertFromJson = convertMode === 'json-csv' || convertMode === 'json-yaml';

  return (
    <div className="flex flex-col h-screen" style={{ background: '#030712', color: '#f9fafb' }}>
      {/* Header */}
      <header className="shrink-0 flex items-center gap-3 px-4 py-2 border-b"
              style={{ background: '#111827', borderColor: '#1f2937' }}>
        <span style={{ color: '#60a5fa', fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>
          JSON Tools
        </span>
        <span style={{ color: '#4b5563', fontSize: '0.7rem' }}>client-side only</span>
      </header>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left pane */}
        <div className="flex flex-col p-3 gap-2 min-h-0" style={{ width: '50%', borderRight: '1px solid #1f2937' }}>
          <JsonEditor
            value={input}
            onChange={setInput}
            validation={validation}
            placeholder="Paste JSON here..."
            label="Input JSON"
            onFileUpload={handleFileUpload}
          />
        </div>

        {/* Right pane */}
        <div className="flex flex-col min-h-0" style={{ width: '50%' }}>
          {/* Tab bar */}
          <div className="shrink-0 flex border-b" style={{ background: '#111827', borderColor: '#1f2937' }}>
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 12px',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  color: activeTab === tab.id ? '#60a5fa' : '#6b7280',
                  background: activeTab === tab.id ? '#030712' : 'transparent',
                  cursor: 'pointer',
                  border: 'none',
                  borderBottom: activeTab === tab.id ? '2px solid #3b82f6' : '2px solid transparent',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab body */}
          <div className="flex-1 min-h-0 overflow-hidden p-3">

            {activeTab === 'format' && (
              <div className="flex flex-col gap-3 h-full">
                <div className="flex items-center gap-2 shrink-0">
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Indent:</span>
                  {([2, 4, 8, '\t'] as IndentValue[]).map(v => (
                    <button
                      key={String(v)}
                      onClick={() => setIndent(v)}
                      style={{
                        fontSize: '0.7rem',
                        padding: '1px 8px',
                        borderRadius: 4,
                        border: '1px solid',
                        borderColor: indent === v ? '#2563eb' : '#374151',
                        background: indent === v ? '#1e3a8a' : '#1f2937',
                        color: indent === v ? '#bfdbfe' : '#9ca3af',
                        cursor: 'pointer',
                      }}
                    >
                      {v === '\t' ? 'Tab' : `${v} sp`}
                    </button>
                  ))}
                </div>
                <div className="flex-1 min-h-0 grid gap-3" style={{ gridTemplateRows: '1fr 1fr' }}>
                  <OutputPanel
                    label="Formatted"
                    content={formatted}
                    filename="formatted.json"
                    error={validation.valid ? undefined : validation.error}
                  />
                  <OutputPanel
                    label="Minified"
                    content={minified}
                    filename="minified.json"
                    error={validation.valid ? undefined : validation.error}
                  />
                </div>
              </div>
            )}

            {activeTab === 'convert' && (
              <div className="flex flex-col gap-3 h-full">
                <div className="flex flex-wrap gap-1 shrink-0">
                  {CONVERT_MODES.map(m => (
                    <button
                      key={m.id}
                      onClick={() => { setConvertMode(m.id); setConvertInput(''); }}
                      style={{
                        fontSize: '0.7rem',
                        padding: '2px 8px',
                        borderRadius: 4,
                        border: '1px solid',
                        borderColor: convertMode === m.id ? '#2563eb' : '#374151',
                        background: convertMode === m.id ? '#1e3a8a' : '#1f2937',
                        color: convertMode === m.id ? '#bfdbfe' : '#9ca3af',
                        cursor: 'pointer',
                      }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {!isConvertFromJson && (
                  <div className="shrink-0" style={{ height: 180 }}>
                    <JsonEditor
                      value={convertInput}
                      onChange={setConvertInput}
                      validation={null}
                      placeholder={convertMode === 'csv-json' ? 'Paste CSV here...' : 'Paste YAML here...'}
                      label={convertMode === 'csv-json' ? 'CSV Input' : 'YAML Input'}
                      onFileUpload={handleConvertFileUpload}
                    />
                  </div>
                )}

                {isConvertFromJson && !validation.valid && (
                  <div style={{ fontSize: '0.75rem', color: '#f87171', background: '#450a0a', border: '1px solid #7f1d1d', borderRadius: 4, padding: '4px 8px' }}>
                    Fix the JSON input first.
                  </div>
                )}

                <div className="flex-1 min-h-0">
                  <OutputPanel
                    label="Output"
                    content={convertResult.output}
                    filename={currentConvert.outputFilename}
                    error={convertResult.error}
                  />
                </div>
              </div>
            )}

            {activeTab === 'query' && (
              <div className="h-full">
                {validation.valid && parsed !== null
                  ? <QueryBox data={parsed} />
                  : <div style={{ color: '#6b7280', fontSize: '0.875rem', paddingTop: 16 }}>Fix the JSON input to use the query tool.</div>
                }
              </div>
            )}

            {activeTab === 'tree' && (
              <div className="h-full">
                {validation.valid && parsed !== null
                  ? <TreeView data={parsed} />
                  : <div style={{ color: '#6b7280', fontSize: '0.875rem', paddingTop: 16 }}>Fix the JSON input to see the tree view.</div>
                }
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
