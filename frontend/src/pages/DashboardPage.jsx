import {
  AlertCircle,
  ArrowLeftRight,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import DocumentInputCard from '../components/DocumentInputCard';

const SAMPLE_DOC_1 = `Data structures and algorithms form the foundation of efficient software engineering.
In string processing, a suffix array is a sorted array of all suffixes of a given string.
Prefix doubling constructs the suffix array in O(n log n) time by sorting suffixes according to prefixes of length 1, 2, 4, and so on.
Once the suffix array is built, Kasai's algorithm computes the Longest Common Prefix (LCP) array in linear O(n) time.`;

const SAMPLE_DOC_2 = `Efficient string processing relies heavily on classic data structures and algorithms.
A suffix array is a sorted array of all suffixes of a given string, allowing fast substring search.
Using prefix doubling constructs the suffix array in O(n log n) time without requiring complex pointer-heavy suffix trees.
Afterward, Kasai's algorithm computes the Longest Common Prefix (LCP) array in linear O(n) time to reveal repeated or shared text.`;

export default function DashboardPage({
  doc1,
  setDoc1,
  doc1Name,
  setDoc1Name,
  doc2,
  setDoc2,
  doc2Name,
  setDoc2Name,
  minMatchLength,
  setMinMatchLength,
  onAnalyze,
  isAnalyzing,
  errorMessage,
  setErrorMessage,
}) {
  const handleLoadSample = () => {
    setDoc1Name('Lecture_Notes_A.txt');
    setDoc2Name('Student_Draft_B.txt');
    setDoc1(SAMPLE_DOC_1);
    setDoc2(SAMPLE_DOC_2);
    setErrorMessage('');
  };

  const handleSwapDocuments = () => {
    const tempText = doc1;
    const tempName = doc1Name;
    setDoc1(doc2);
    setDoc1Name(doc2Name);
    setDoc2(tempText);
    setDoc2Name(tempName);
    setErrorMessage('');
  };

  return (
    <div className="space-y-6">
      {/* Header / Short Introduction */}
      <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Suffix Array · Prefix Doubling · Kasai LCP
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Document Similarity Workspace
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Compare two plain-text documents to detect common substrings, exact
            matching positions, and the longest shared passage using original
            from-scratch Suffix Array and Kasai LCP algorithms.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 transition-colors"
          >
            Load Sample Texts
          </button>
          <button
            type="button"
            onClick={handleSwapDocuments}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white/55 hover:bg-white/80 border border-slate-200/70 transition-colors"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-slate-500" />
            Swap
          </button>
        </div>
      </div>

      {/* Validation / Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50/80 backdrop-blur-md border border-rose-200/80 px-4 py-3 flex items-start gap-3 text-sm text-rose-800"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Unable to analyze documents</p>
            <p className="text-rose-700 text-xs mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Two Document Input Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <DocumentInputCard
          label="Document 1"
          accentColor="indigo"
          name={doc1Name}
          onNameChange={setDoc1Name}
          text={doc1}
          onTextChange={(val) => {
            setDoc1(val);
            if (errorMessage) setErrorMessage('');
          }}
          onFileError={setErrorMessage}
        />
        <DocumentInputCard
          label="Document 2"
          accentColor="violet"
          name={doc2Name}
          onNameChange={setDoc2Name}
          text={doc2}
          onTextChange={(val) => {
            setDoc2(val);
            if (errorMessage) setErrorMessage('');
          }}
          onFileError={setErrorMessage}
        />
      </div>

      {/* Action Bar */}
      <div className="bg-white/45 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="min-match-select"
            className="text-sm font-medium text-slate-700"
          >
            Minimum match length:
          </label>
          <select
            id="min-match-select"
            value={minMatchLength}
            onChange={(e) => setMinMatchLength(Number(e.target.value))}
            className="rounded-lg border border-slate-200/70 bg-white/50 px-3 py-1.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value={3}>3 characters</option>
            <option value={4}>4 characters (Default)</option>
            <option value={6}>6 characters</option>
            <option value={10}>10 characters</option>
            <option value={15}>15 characters</option>
          </select>
          <span className="text-xs text-slate-500">
            Filters out incidental short character overlaps.
          </span>
        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 shadow-sm hover:shadow transition-all cursor-pointer disabled:cursor-not-allowed"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing Suffixes...
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              Analyze Documents
            </>
          )}
        </button>
      </div>
    </div>
  );
}
