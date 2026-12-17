import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  FileCode2,
  Hash,
  Info,
  Layers,
  Repeat,
  Search,
} from 'lucide-react';
import HighlightedDocument from '../components/HighlightedDocument';
import SimilarityGauge from '../components/SimilarityGauge';

export default function ResultsPage({
  result,
  doc1,
  doc2,
  onBackToDashboard,
}) {
  if (!result) {
    return (
      <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-12 text-center max-w-xl mx-auto mt-8">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
          <Search className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">No Analysis Run Yet</h2>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Enter or upload two documents on the Dashboard and click{' '}
          <span className="font-semibold text-slate-800">Analyze Documents</span>{' '}
          to inspect similarity metrics, matching substrings, and character positions.
        </p>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Go to Dashboard
        </button>
      </div>
    );
  }

  const {
    similarity_percentage,
    similarity_details,
    longest_matching_substring,
    total_matching_sections,
    matching_sections,
    doc1_matched_intervals,
    doc2_matched_intervals,
    document_stats,
    repeated_substrings,
    suffix_array_info,
    lcp_info,
    explanation,
    min_match_length_used,
  } = result;

  const doc1Stats = document_stats.doc1;
  const doc2Stats = document_stats.doc2;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Analysis Results
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Comparing <span className="font-medium text-slate-700">{doc1Stats.name}</span>{' '}
            and <span className="font-medium text-slate-700">{doc2Stats.name}</span>{' '}
            (min match: {min_match_length_used} chars)
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-white/55 hover:bg-white/80 backdrop-blur-md border border-white/60 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Edit Documents
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Educational Similarity</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {similarity_percentage.toFixed(1)}%
          </p>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, similarity_percentage)}%` }}
            />
          </div>
        </div>

        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Longest Matching Substring</span>
            <Hash className="w-4 h-4 text-violet-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {longest_matching_substring.length}{' '}
            <span className="text-sm font-normal text-slate-500">chars</span>
          </p>
          <p className="text-xs text-slate-500 mt-2 truncate font-mono">
            {longest_matching_substring.length > 0
              ? `"${longest_matching_substring.substring}"`
              : 'No shared substring'}
          </p>
        </div>

        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Matching Sections Found</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {total_matching_sections}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Non-redundant shared substrings
          </p>
        </div>

        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Document Word Counts</span>
            <FileCode2 className="w-4 h-4 text-slate-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-3">
            <div>
              <span className="text-2xl font-bold text-slate-900">
                {doc1Stats.word_count}
              </span>
              <span className="text-xs text-slate-500 ml-1">Doc 1</span>
            </div>
            <span className="text-slate-300">/</span>
            <div>
              <span className="text-2xl font-bold text-slate-900">
                {doc2Stats.word_count}
              </span>
              <span className="text-xs text-slate-500 ml-1">Doc 2</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {doc1Stats.char_count} &amp; {doc2Stats.char_count} characters
          </p>
        </div>
      </div>

      {/* Visual Indicator + Clear Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 flex flex-col items-center justify-center">
          <SimilarityGauge percentage={similarity_percentage} />
          <div className="w-full mt-4 space-y-2.5 text-xs">
            <div>
              <div className="flex justify-between text-slate-600 mb-1">
                <span className="truncate max-w-[160px] font-medium">
                  {doc1Stats.name} coverage
                </span>
                <span className="font-semibold text-indigo-700">
                  {similarity_details.doc1_coverage_percentage}%
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{
                    width: `${similarity_details.doc1_coverage_percentage}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-600 mb-1">
                <span className="truncate max-w-[160px] font-medium">
                  {doc2Stats.name} coverage
                </span>
                <span className="font-semibold text-violet-700">
                  {similarity_details.doc2_coverage_percentage}%
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-600 rounded-full"
                  style={{
                    width: `${similarity_details.doc2_coverage_percentage}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Result Explanation
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {explanation}
            </p>

            {longest_matching_substring.length > 0 && (
              <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-indigo-800 uppercase tracking-wide">
                    Longest Matching Substring ({longest_matching_substring.length} chars)
                  </span>
                  <span className="text-xs text-indigo-700 font-mono">
                    Doc 1 pos: [{longest_matching_substring.doc1_positions.join(', ')}] · Doc 2 pos: [{longest_matching_substring.doc2_positions.join(', ')}]
                  </span>
                </div>
                <p className="text-sm font-mono text-slate-900 bg-white/55 rounded-lg p-3 border border-indigo-100/80 whitespace-pre-wrap break-words">
                  {longest_matching_substring.substring}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white/35 border border-white/60 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p>{similarity_details.methodology_note}</p>
          </div>
        </div>
      </div>

      {/* Highlighted Matching Text Side-by-Side */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            Highlighted Matching Text
          </h3>
          <span className="text-xs text-slate-500">
            Hover over highlighted spans to view exact character ranges
          </span>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <HighlightedDocument
            title={doc1Stats.name}
            text={doc1}
            intervals={doc1_matched_intervals}
            accent="indigo"
          />
          <HighlightedDocument
            title={doc2Stats.name}
            text={doc2}
            intervals={doc2_matched_intervals}
            accent="violet"
          />
        </div>
      </div>

      {/* Matching Text Sections & Starting Positions */}
      <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/50 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Matching Text Sections ({total_matching_sections})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Zero-based starting character indices in both documents
            </p>
          </div>
        </div>

        {matching_sections.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No matching substrings met the minimum length threshold of{' '}
            {min_match_length_used} characters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/35 border-b border-slate-200/60 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 w-12">#</th>
                  <th className="py-3 px-4">Matched Substring</th>
                  <th className="py-3 px-4 w-24">Length</th>
                  <th className="py-3 px-4 w-44">{doc1Stats.name} Pos</th>
                  <th className="py-3 px-4 w-44">{doc2Stats.name} Pos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {matching_sections.map((section, idx) => (
                  <tr
                    key={`${section.length}-${idx}`}
                    className="hover:bg-white/40 transition-colors"
                  >
                    <td className="py-3 px-4 text-xs text-slate-400 font-medium align-top">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-800 max-w-md break-words whitespace-pre-wrap align-top">
                      &ldquo;{section.substring}&rdquo;
                    </td>
                    <td className="py-3 px-4 align-top">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700">
                        {section.length} chars
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 align-top">
                      [{section.doc1_positions.join(', ')}]
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 align-top">
                      [{section.doc2_positions.join(', ')}]
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Within-Document Repeated Substrings & Compact Suffix Array / LCP Diagnostics */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Repeat className="w-4 h-4 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">
              Within-Document Longest Repeated Substrings
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Computed individually on each document using Kasai&apos;s LCP maximum.
          </p>
          <div className="space-y-3">
            {[
              { label: doc1Stats.name, data: repeated_substrings.doc1 },
              { label: doc2Stats.name, data: repeated_substrings.doc2 },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-white/35 border border-white/60 p-3.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>{item.label}</span>
                  <span>{item.data.length} chars</span>
                </div>
                {item.data.length > 0 ? (
                  <>
                    <p className="mt-1.5 font-mono text-xs text-slate-800 bg-white/55 rounded-lg p-2 border border-slate-200/70 break-words">
                      &ldquo;{item.data.substring}&rdquo;
                    </p>
                    <p className="mt-1.5 text-[11px] font-mono text-slate-500">
                      Positions: [{item.data.positions.join(', ')}]
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">
                    No repeated substring found.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-violet-600" />
              <h3 className="text-base font-bold text-slate-900">
                Suffix Array &amp; LCP Preview
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              Combined N = {suffix_array_info.combined_length} · Sep{' '}
              {suffix_array_info.separator_code_point || 'N/A'}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Showing first {suffix_array_info.sample_size} entries of the generalized
            Suffix Array (max cross-doc LCP: {lcp_info.max_cross_document_lcp}).
          </p>
          <div className="overflow-x-auto max-h-64 overflow-y-auto border border-slate-200/70 rounded-xl bg-white/25">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-white/60 backdrop-blur-sm sticky top-0 border-b border-slate-200/60 text-slate-600">
                <tr>
                  <th className="py-2 px-3">SA[i]</th>
                  <th className="py-2 px-3">Source</th>
                  <th className="py-2 px-3">LCP[i]</th>
                  <th className="py-2 px-3">Suffix Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {suffix_array_info.sample.map((row) => (
                  <tr key={row.rank} className="hover:bg-white/40">
                    <td className="py-1.5 px-3 text-slate-700">
                      {row.combined_index}
                    </td>
                    <td className="py-1.5 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-sans font-semibold ${
                          row.source === 'doc1'
                            ? 'bg-indigo-50 text-indigo-700'
                            : row.source === 'doc2'
                              ? 'bg-violet-50 text-violet-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {row.source}@{row.local_index}
                      </span>
                    </td>
                    <td className="py-1.5 px-3 font-semibold text-slate-800">
                      {row.lcp}
                    </td>
                    <td className="py-1.5 px-3 text-slate-600 truncate max-w-[180px]">
                      {row.preview}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
