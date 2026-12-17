export default function HighlightedDocument({
  title,
  text,
  intervals = [],
  accent = 'indigo',
}) {
  if (!text) {
    return null;
  }

  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const segments = [];
  let cursor = 0;

  for (const [start, end] of sorted) {
    if (start > cursor) {
      segments.push({
        text: text.slice(cursor, start),
        matched: false,
        start: cursor,
        end: start,
      });
    }
    const clampedStart = Math.max(cursor, start);
    if (end > clampedStart) {
      segments.push({
        text: text.slice(clampedStart, end),
        matched: true,
        start: clampedStart,
        end,
      });
      cursor = end;
    }
  }

  if (cursor < text.length) {
    segments.push({
      text: text.slice(cursor),
      matched: false,
      start: cursor,
      end: text.length,
    });
  }

  const highlightClass =
    accent === 'violet'
      ? 'bg-violet-100 text-violet-950 border-b-2 border-violet-400 rounded-sm px-0.5'
      : 'bg-indigo-100 text-indigo-950 border-b-2 border-indigo-400 rounded-sm px-0.5';

  return (
    <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm flex flex-col overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200/50 flex items-center justify-between bg-white/30">
        <h3 className="text-sm font-semibold text-slate-800 truncate">{title}</h3>
        <span className="text-xs text-slate-500 shrink-0">
          {sorted.length} matched {sorted.length === 1 ? 'span' : 'spans'}
        </span>
      </div>
      <div className="p-5 max-h-80 overflow-y-auto font-mono text-xs sm:text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
        {segments.map((seg, index) =>
          seg.matched ? (
            <mark
              key={`${seg.start}-${seg.end}-${index}`}
              title={`Matched range [${seg.start}..${seg.end})`}
              className={highlightClass}
            >
              {seg.text}
            </mark>
          ) : (
            <span key={`${seg.start}-${seg.end}-${index}`}>{seg.text}</span>
          )
        )}
      </div>
    </div>
  );
}
