import { BookOpen, Clock, Code2, GitCompare, Layers } from 'lucide-react';

const BANANA_SUFFIXES = [
  { index: 5, suffix: 'a', lcp: 0 },
  { index: 3, suffix: 'ana', lcp: 1 },
  { index: 1, suffix: 'anana', lcp: 3 },
  { index: 0, suffix: 'banana', lcp: 0 },
  { index: 4, suffix: 'na', lcp: 0 },
  { index: 2, suffix: 'nana', lcp: 2 },
];

const COMPLEXITY_ROWS = [
  {
    step: 'Prefix Doubling (Suffix Array)',
    time: 'O(n log n)',
    space: 'O(n)',
    note: 'log2(n) doubling rounds, O(n) counting sort per round',
  },
  {
    step: "Kasai's LCP Array",
    time: 'O(n)',
    space: 'O(n)',
    note: 'Matched prefix length k decreases by at most 1 per step',
  },
  {
    step: 'Longest Repeated Substring',
    time: 'O(n)',
    space: 'O(n)',
    note: 'Single scan for max(LCP) and adjacent SA indices',
  },
  {
    step: 'Cross-Document Matching',
    time: 'O(n log n)',
    space: 'O(n)',
    note: 'Generalized SA over doc1 + SEP + doc2 (n = |doc1| + |doc2| + 1)',
  },
];

export default function AlgorithmsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          Viva &amp; Concept Reference
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          How TextGuard&apos;s DSA Algorithms Work
        </h2>
        <p className="text-sm text-slate-600 mt-1.5 max-w-3xl leading-relaxed">
          TextGuard implements Suffix Array construction (Prefix Doubling) and
          Kasai&apos;s Longest Common Prefix (LCP) algorithm manually from scratch
          in Python—without external string-matching libraries.
        </p>
      </div>

      {/* Section 1 & 2: Suffixes and Suffix Array */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 space-y-3">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-base">
            <Code2 className="w-5 h-5" />
            <h3>1. What is a Suffix?</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            A <strong>suffix</strong> of a string <code className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-800">T</code> of length <code className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-800">n</code> starting at index <code className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-800">i</code> is the substring <code className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-800">T[i : n]</code>.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            For example, for <code className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-800">&quot;banana&quot;</code> (length 6), the 6 suffixes are:
          </p>
          <ul className="text-xs font-mono text-slate-700 bg-white/35 rounded-xl p-3.5 border border-white/60 space-y-1">
            <li>0: &quot;banana&quot;</li>
            <li>1: &quot;anana&quot;</li>
            <li>2: &quot;nana&quot;</li>
            <li>3: &quot;ana&quot;</li>
            <li>4: &quot;na&quot;</li>
            <li>5: &quot;a&quot;</li>
          </ul>
        </div>

        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 space-y-3">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-base">
            <Layers className="w-5 h-5" />
            <h3>2. What is a Suffix Array?</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            A <strong>Suffix Array (SA)</strong> stores only the <em>starting indices</em> of all suffixes sorted in lexicographical (dictionary) order. Because it stores integers instead of full strings or tree pointers, it uses just <strong>O(n)</strong> space.
          </p>
          <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white/25">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/45 text-slate-600 border-b border-slate-200/60">
                <tr>
                  <th className="py-2 px-3">Rank</th>
                  <th className="py-2 px-3">SA[i]</th>
                  <th className="py-2 px-3">Sorted Suffix</th>
                  <th className="py-2 px-3">LCP[i]</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {BANANA_SUFFIXES.map((row, rank) => (
                  <tr key={row.index} className="hover:bg-white/40">
                    <td className="py-1.5 px-3 text-slate-400">{rank}</td>
                    <td className="py-1.5 px-3 font-semibold text-indigo-700">
                      {row.index}
                    </td>
                    <td className="py-1.5 px-3 text-slate-800">
                      &quot;{row.suffix}&quot;
                    </td>
                    <td className="py-1.5 px-3 font-semibold text-violet-700">
                      {row.lcp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Section 3: Prefix Doubling */}
      <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 space-y-3">
        <div className="flex items-center gap-2 text-violet-700 font-bold text-base">
          <Clock className="w-5 h-5" />
          <h3>3. How Prefix Doubling Works — O(n log n)</h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Sorting suffixes naively takes <strong>O(n² log n)</strong> because comparing two strings takes up to O(n) time. <strong>Prefix Doubling</strong> reduces this to <strong>O(n log n)</strong> by sorting suffixes in rounds of power-of-two lengths (<code className="px-1 bg-slate-100 rounded">k = 1, 2, 4, 8, ...</code>):
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="rounded-xl bg-white/35 border border-white/60 p-4">
            <span className="text-xs font-bold text-indigo-700 uppercase">Step 1 · k = 1</span>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Assign integer ranks to each single character. Sort suffixes by pairs <code className="font-mono">(rank[i], rank[i+1])</code> using two linear Counting Sort passes.
            </p>
          </div>
          <div className="rounded-xl bg-white/35 border border-white/60 p-4">
            <span className="text-xs font-bold text-indigo-700 uppercase">Step 2 · Double k</span>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Already knowing the rank of every <em>k</em>-length prefix, a <em>2k</em>-length prefix is just the pair <code className="font-mono">(rank[i], rank[i+k])</code>—an O(1) integer comparison!
            </p>
          </div>
          <div className="rounded-xl bg-white/35 border border-white/60 p-4">
            <span className="text-xs font-bold text-indigo-700 uppercase">Step 3 · Early Stop</span>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              After at most <code className="font-mono">⌈log₂(n)⌉</code> rounds (or earlier when all ranks are unique), the exact Suffix Array order is complete.
            </p>
          </div>
        </div>
      </div>

      {/* Section 4 & 5: LCP Array and Kasai's Algorithm */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 space-y-3">
          <h3 className="text-base font-bold text-slate-900">
            4. What is the LCP Array?
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            The <strong>Longest Common Prefix (LCP)</strong> array stores, at index <code className="px-1 bg-slate-100 rounded">i</code>, the number of matching leading characters between adjacent sorted suffixes <code className="px-1 bg-slate-100 rounded">SA[i - 1]</code> and <code className="px-1 bg-slate-100 rounded">SA[i]</code>.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            In the <code className="px-1 bg-slate-100 rounded">&quot;banana&quot;</code> table above, <code className="px-1 bg-slate-100 rounded">LCP[2] = 3</code> because <code className="px-1 bg-slate-100 rounded">&quot;ana&quot;</code> and <code className="px-1 bg-slate-100 rounded">&quot;anana&quot;</code> share 3 characters: <code className="px-1 bg-slate-100 rounded">&quot;ana&quot;</code>.
          </p>
        </div>

        <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 space-y-3">
          <h3 className="text-base font-bold text-slate-900">
            5. How Kasai&apos;s Algorithm Works — O(n)
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Instead of comparing adjacent suffixes from index 0 every time (which would take O(n²)), <strong>Kasai&apos;s algorithm</strong> processes suffixes in text order <code className="px-1 bg-slate-100 rounded">i = 0, 1, ..., n-1</code> using one key property:
          </p>
          <div className="rounded-xl bg-violet-50/70 border border-violet-100 p-3.5 text-xs text-slate-700 leading-relaxed">
            If suffix <code className="font-mono">T[i:]</code> shares <strong>k</strong> characters with its predecessor in the Suffix Array, then removing the first character (<code className="font-mono">T[i+1:]</code>) still guarantees at least <strong>k - 1</strong> matching characters with its predecessor! So <code className="font-mono">k</code> decreases at most <code className="font-mono">n</code> times total, giving <strong>O(n)</strong> runtime.
          </div>
        </div>
      </div>

      {/* Section 6: Longest Repeated Substring & Cross-Document Matching */}
      <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2 text-blue-700 font-bold text-base">
          <GitCompare className="w-5 h-5" />
          <h3>6. Longest Repeated Substring &amp; Cross-Document Similarity</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-slate-600 leading-relaxed">
          <div>
            <h4 className="font-semibold text-slate-900 mb-1">
              Longest Repeated Substring (Single Document)
            </h4>
            <p>
              Any repeated substring appears as a common prefix of at least two suffixes, which must sit next to each other in the sorted Suffix Array. Therefore, the maximum value in the LCP array directly gives the length of the longest repeated substring, and <code className="px-1 bg-slate-100 rounded">SA[idx]</code> gives its starting index!
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 mb-1">
              Cross-Document Matching (TextGuard Scanner)
            </h4>
            <p>
              TextGuard joins both documents as <code className="px-1 bg-slate-100 rounded font-mono">doc1 + SEP + doc2</code> using a unique separator character not found in either text. After building SA and LCP, it inspects suffix pairs originating from <em>different</em> documents, clamps match lengths at document boundaries so matches never bleed across the separator, and merges overlapping intervals to calculate the educational similarity percentage.
            </p>
          </div>
        </div>

        {/* Complexity Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200/70 bg-white/25 mt-2">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/45 text-slate-700 border-b border-slate-200/60">
              <tr>
                <th className="py-2.5 px-4">Algorithm Step</th>
                <th className="py-2.5 px-4">Time Complexity</th>
                <th className="py-2.5 px-4">Space Complexity</th>
                <th className="py-2.5 px-4">Key Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COMPLEXITY_ROWS.map((row) => (
                <tr key={row.step} className="hover:bg-white/40">
                  <td className="py-2.5 px-4 font-semibold text-slate-800">
                    {row.step}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-indigo-700 font-semibold">
                    {row.time}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-700">
                    {row.space}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
