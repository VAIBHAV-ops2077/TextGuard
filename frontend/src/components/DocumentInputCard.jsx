import { useRef } from 'react';
import { FileText, Trash2, Upload } from 'lucide-react';

export default function DocumentInputCard({
  label,
  accentColor = 'indigo',
  name,
  onNameChange,
  text,
  onTextChange,
  onFileError,
}) {
  const fileInputRef = useRef(null);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  const badgeClasses =
    accentColor === 'violet'
      ? 'bg-violet-50 text-violet-700 border-violet-200'
      : 'bg-indigo-50 text-indigo-700 border-indigo-200';

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.txt') && file.type && !file.type.startsWith('text/')) {
      onFileError?.(`Unsupported file "${file.name}". Please upload a .txt plain text file.`);
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const content = typeof loadEvent.target?.result === 'string' ? loadEvent.target.result : '';
      onTextChange(content);
      onNameChange(file.name);
      onFileError?.('');
    };
    reader.onerror = () => {
      onFileError?.(`Could not read file "${file.name}".`);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col">
      {/* Card Header */}
      <div className="px-5 py-4 border-b border-slate-200/50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border ${badgeClasses}`}
          >
            {label}
          </span>
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <FileText className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              aria-label={`${label} name`}
              placeholder="Document name"
              className="text-sm font-semibold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:outline-none px-1 py-0.5 w-full min-w-0 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,text/plain"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white/50 hover:bg-white/80 border border-slate-200/70 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-600" />
            Upload TXT
          </button>
          {text.length > 0 && (
            <button
              type="button"
              onClick={() => onTextChange('')}
              title="Clear document"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Textarea Input */}
      <div className="p-5 flex-1 flex flex-col">
        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={`Paste or type ${label.toLowerCase()} text here, or upload a .txt file...`}
          rows={11}
          className="w-full flex-1 resize-y rounded-xl border border-slate-200/70 bg-white/35 focus:bg-white/65 p-3.5 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono leading-relaxed"
        />
      </div>

      {/* Footer Metrics */}
      <div className="px-5 py-3 bg-white/30 border-t border-slate-200/50 rounded-b-2xl flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <span>
            <strong className="font-semibold text-slate-700">{wordCount}</strong>{' '}
            {wordCount === 1 ? 'word' : 'words'}
          </span>
          <span>
            <strong className="font-semibold text-slate-700">{charCount}</strong>{' '}
            {charCount === 1 ? 'character' : 'characters'}
          </span>
        </div>
        <span className="text-[11px] text-slate-400">Plain text (.txt)</span>
      </div>
    </div>
  );
}
