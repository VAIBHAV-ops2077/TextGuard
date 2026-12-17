import { useCallback, useEffect, useState } from 'react';
import { analyzeDocuments, checkBackendHealth } from './api/client';
import GradientASCII from './components/GradientASCII';
import Sidebar from './components/Sidebar';
import AlgorithmsPage from './pages/AlgorithmsPage';
import DashboardPage from './pages/DashboardPage';
import ResultsPage from './pages/ResultsPage';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [doc1, setDoc1] = useState('');
  const [doc1Name, setDoc1Name] = useState('Document_1.txt');
  const [doc2, setDoc2] = useState('');
  const [doc2Name, setDoc2Name] = useState('Document_2.txt');
  const [minMatchLength, setMinMatchLength] = useState(4);

  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [backendStatus, setBackendStatus] = useState('checking');

  const verifyHealth = useCallback(async () => {
    setBackendStatus('checking');
    try {
      await checkBackendHealth();
      setBackendStatus('online');
    } catch {
      setBackendStatus('offline');
    }
  }, []);

  useEffect(() => {
    verifyHealth();
  }, [verifyHealth]);

  const handleAnalyze = async () => {
    if (!doc1.trim() || !doc2.trim()) {
      setErrorMessage(
        'Please enter or upload non-empty text in both Document 1 and Document 2 before analyzing.'
      );
      return;
    }

    setErrorMessage('');
    setIsAnalyzing(true);
    try {
      const data = await analyzeDocuments({
        doc1,
        doc2,
        doc1Name,
        doc2Name,
        minMatchLength,
      });
      setAnalysisResult(data);
      setBackendStatus('online');
      setActivePage('results');
    } catch (err) {
      setErrorMessage(
        err.message ||
          'Could not connect to the Flask backend. Ensure app.py is running on port 5001.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <GradientASCII
          colors={['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={18}
          density={0.8}
          lightMode={true}
          gradientOpacity={0.85}
          glyphOpacity={0.8}
        />
      </div>

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        hasResults={Boolean(analysisResult)}
        backendStatus={backendStatus}
        onRetryHealth={verifyHealth}
      />

      <main className="relative z-10 flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {activePage === 'dashboard' && (
          <DashboardPage
            doc1={doc1}
            setDoc1={setDoc1}
            doc1Name={doc1Name}
            setDoc1Name={setDoc1Name}
            doc2={doc2}
            setDoc2={setDoc2}
            doc2Name={doc2Name}
            setDoc2Name={setDoc2Name}
            minMatchLength={minMatchLength}
            setMinMatchLength={setMinMatchLength}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            errorMessage={errorMessage}
            setErrorMessage={setErrorMessage}
          />
        )}

        {activePage === 'results' && (
          <ResultsPage
            result={analysisResult}
            doc1={doc1}
            doc2={doc2}
            onBackToDashboard={() => setActivePage('dashboard')}
          />
        )}

        {activePage === 'algorithms' && <AlgorithmsPage />}
      </main>
    </div>
  );
}
