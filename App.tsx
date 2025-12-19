
import React, { useState } from 'react';
import { parseResumeNER } from './services/geminiService';
import { ExtractionResult, ParseHistoryItem, ExtractionStatus } from './types';
import ExtractionCard from './components/ExtractionCard';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [status, setStatus] = useState<ExtractionStatus>(ExtractionStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ParseHistoryItem[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setInputText(text);
      };
      reader.readAsText(file);
    }
  };

  const handleExtract = async () => {
    if (!inputText.trim()) {
      setError("Please provide some resume text first.");
      return;
    }

    setStatus(ExtractionStatus.LOADING);
    setError(null);

    try {
      const result = await parseResumeNER(inputText);
      const newItem: ParseHistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        fileName: fileName || undefined,
        textSnippet: inputText.slice(0, 100),
        result
      };
      setHistory(prev => [newItem, ...prev]);
      setStatus(ExtractionStatus.SUCCESS);
      // Optional: Clear input or scroll to top of history
      setInputText('');
      setFileName(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during extraction.");
      setStatus(ExtractionStatus.ERROR);
    }
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-24">
      {/* Header */}
      <header className="mb-10 text-center">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl mb-5 shadow-xl shadow-indigo-100">
           <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Zenith Resume NER</h1>
        <p className="text-slate-500 mt-4 text-lg max-w-2xl mx-auto leading-relaxed">
          High-fidelity entity extraction and contact parsing. Powered by Gemini-3 for unparalleled accuracy in professional profile analysis.
        </p>
      </header>

      {/* Main Content */}
      <main className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Input Section */}
        <section className="xl:col-span-6 space-y-6">
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 p-8">
            <div className="flex items-center justify-between mb-5">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"/></svg>
                Resume Content
              </label>
              <div className="flex gap-3">
                 <label className="cursor-pointer bg-slate-50 hover:bg-white hover:border-indigo-300 text-slate-600 text-xs font-bold px-4 py-2 rounded-xl border border-slate-200 transition-all shadow-sm">
                  Upload File
                  <input type="file" className="hidden" accept=".txt,.md" onChange={handleFileUpload} />
                </label>
                {inputText && (
                  <button 
                    onClick={() => { setInputText(''); setFileName(null); }}
                    className="text-slate-400 hover:text-red-500 text-xs font-bold transition-colors uppercase tracking-widest"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            
            <textarea
              className="w-full min-h-[400px] p-6 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 focus:bg-white outline-none transition-all resize-none font-mono text-sm text-slate-800 leading-relaxed shadow-inner"
              placeholder="Paste raw resume text here to start extraction..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />

            {fileName && (
              <div className="mt-4 flex items-center text-xs font-semibold text-indigo-700 bg-indigo-50/50 px-4 py-3 rounded-xl border border-indigo-100">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                Active File: <span className="ml-1 opacity-70">{fileName}</span>
              </div>
            )}

            {error && (
              <div className="mt-5 p-4 bg-red-50 text-red-800 border border-red-100 rounded-2xl text-sm flex items-start animate-pulse">
                <svg className="w-5 h-5 mr-3 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="font-medium">{error}</div>
              </div>
            )}

            <button
              onClick={handleExtract}
              disabled={status === ExtractionStatus.LOADING || !inputText.trim()}
              className={`mt-8 w-full py-5 px-8 rounded-2xl text-white font-black text-lg tracking-tight shadow-2xl transition-all transform hover:-translate-y-1 active:scale-[0.98] ${
                status === ExtractionStatus.LOADING || !inputText.trim()
                ? 'bg-slate-300 shadow-none cursor-not-allowed opacity-60'
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
              }`}
            >
              {status === ExtractionStatus.LOADING ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-4 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Parsing Intelligence...
                </span>
              ) : 'Extract Entities'}
            </button>
          </div>
        </section>

        {/* History / Results Section */}
        <section className="xl:col-span-6 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
              Recent Extractions
              {history.length > 0 && (
                <span className="bg-slate-200 text-slate-600 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {history.length}
                </span>
              )}
            </h2>
            {history.length > 0 && (
              <button 
                onClick={clearHistory}
                className="text-xs font-bold text-slate-400 hover:text-red-400 transition-colors uppercase tracking-widest"
              >
                Reset All
              </button>
            )}
          </div>

          <div className="space-y-8 max-h-[900px] overflow-y-auto pr-2 custom-scrollbar pb-10">
            {history.length === 0 ? (
              <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-16 text-center shadow-sm">
                <div className="text-slate-200 mb-6 flex justify-center">
                  <svg className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <p className="text-slate-400 font-semibold text-lg">Your parsing history will appear here.</p>
                <p className="text-slate-300 text-sm mt-2">Submit a resume to get started with automated NER extraction.</p>
              </div>
            ) : (
              history.map((item) => (
                <ExtractionCard 
                  key={item.id} 
                  result={item.result} 
                  title={item.fileName || item.result.person[0]?.value || 'Anonymous Candidate'}
                  timestamp={item.timestamp}
                />
              ))
            )}
          </div>
        </section>
      </main>

      {/* Status Bar */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/70 backdrop-blur-xl border-t border-slate-200/50 py-4 px-8 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-slate-500 text-[10px] font-bold uppercase tracking-widest">
          <div className="flex items-center gap-6">
            <span className="flex items-center group">
              <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2 animate-pulse"></span>
              Gemini-3 Flash
            </span>
            <span className="hidden sm:inline opacity-30">|</span>
            <span className="hidden sm:inline text-slate-400">Context: 128k Tokens</span>
            <span className="hidden sm:inline opacity-30">|</span>
            <span className="hidden sm:inline text-slate-400">NER Precision: High</span>
          </div>
          <div className="text-indigo-600/60">© 2025 Zenith AI Systems</div>
        </div>
      </footer>
    </div>
  );
};

export default App;
