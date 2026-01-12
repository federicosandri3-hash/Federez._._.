
import React, { useState, useEffect, useCallback } from 'react';
import { History, Film, ScanLine, Type, Send, Trash2, ArrowRight, Clapperboard } from 'lucide-react';
import { MovieInfo, AppState } from './types';
import ScannerView from './components/ScannerView';
import ResultView from './components/ResultView';
import { recognizeMovie } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [history, setHistory] = useState<MovieInfo[]>([]);
  const [currentResult, setCurrentResult] = useState<MovieInfo | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchDescription, setSearchDescription] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('cinesnap_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveToHistory = useCallback((movie: MovieInfo) => {
    setHistory(prev => {
      const updated = [movie, ...prev].slice(0, 30);
      localStorage.setItem('cinesnap_history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleRecognition = async (base64?: string, text?: string) => {
    setAppState(AppState.SCANNING);
    setErrorMessage(null);
    try {
      const result = await recognizeMovie(base64, text);
      setCurrentResult(result);
      saveToHistory(result);
      setAppState(AppState.RESULT);
      setSearchDescription('');
    } catch (error) {
      console.error(error);
      setErrorMessage("Non sono riuscito a identificare la scena. Sii più specifico o riprova con un'immagine più nitida.");
      setAppState(AppState.ERROR);
    }
  };

  const clearHistory = () => {
    if (confirm("Vuoi cancellare definitivamente la tua cronologia?")) {
      localStorage.removeItem('cinesnap_history');
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-600">
      {/* Cinematic Background Elements */}
      <div className="fixed inset-0 pointer-events-none opacity-30 overflow-hidden">
        <div className="absolute top-[-15%] left-[-10%] w-[70%] h-[70%] bg-blue-900/40 rounded-full blur-[180px] animate-pulse"></div>
        <div className="absolute bottom-[-15%] right-[-10%] w-[70%] h-[70%] bg-indigo-900/30 rounded-full blur-[180px]"></div>
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-40 bg-black/50 backdrop-blur-3xl border-b border-white/5 px-8 py-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => { setAppState(AppState.IDLE); setCurrentResult(null); }}>
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-[0_10px_40px_-10px_rgba(37,99,235,0.6)] group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
              <Film size={26} className="text-white" />
            </div>
            <span className="text-3xl font-black tracking-tighter italic select-none">CINESNAP</span>
          </div>
          <button 
            onClick={() => setAppState(AppState.HISTORY)}
            className={`p-3 rounded-2xl transition-all duration-300 ${appState === AppState.HISTORY ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/40' : 'text-zinc-600 hover:bg-white/5 hover:text-white'}`}
          >
            <History size={28} />
          </button>
        </div>
      </nav>

      <main className="pt-36 pb-44 max-w-7xl mx-auto px-8">
        {appState === AppState.IDLE && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-4xl mx-auto">
            <div className="relative mb-20">
              <div className="absolute inset-0 bg-blue-600 blur-[100px] opacity-20 animate-pulse"></div>
              <button 
                onClick={() => setAppState(AppState.SCANNING)}
                className="relative w-64 h-64 bg-blue-600 rounded-full flex flex-col items-center justify-center border-[14px] border-white/5 hover:bg-blue-500 hover:scale-105 active:scale-95 transition-all duration-500 shazam-pulse group shadow-2xl"
              >
                <ScanLine size={80} className="text-white mb-4 group-hover:rotate-12 transition-transform duration-500" />
                <span className="text-white text-[11px] font-black uppercase tracking-[0.4em]">Identifica</span>
              </button>
            </div>
            
            <h2 className="text-6xl md:text-8xl font-black mb-10 leading-[0.8] tracking-tighter">Ogni scena ha un nome.</h2>
            
            {/* Ricerca Testuale Avanzata */}
            <form 
              onSubmit={(e) => { e.preventDefault(); if(searchDescription.trim()) handleRecognition(undefined, searchDescription); }} 
              className="w-full relative group max-w-2xl mx-auto mb-12"
            >
              <div className="absolute inset-0 bg-blue-600/20 rounded-[2.5rem] blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></div>
              <div className="relative flex items-center bg-zinc-900/60 border border-white/10 rounded-[2.5rem] overflow-hidden focus-within:border-blue-500/50 transition-all duration-300 p-2.5 backdrop-blur-md">
                <div className="pl-6 text-zinc-600 group-focus-within:text-blue-500 transition-colors">
                  <Type size={26} />
                </div>
                <input 
                  type="text" 
                  placeholder="Descrivi la scena... (es. 'L'uomo che urla sulla prua del Titanic')"
                  className="w-full bg-transparent px-6 py-5 text-white placeholder-zinc-700 outline-none font-black text-xl tracking-tight"
                  value={searchDescription}
                  onChange={(e) => setSearchDescription(e.target.value)}
                />
                <button 
                  type="submit"
                  disabled={!searchDescription.trim()}
                  className="bg-blue-600 p-5 rounded-[2rem] hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-700 transition-all text-white shadow-2xl active:scale-90"
                >
                  <Send size={26} />
                </button>
              </div>
            </form>

            <p className="text-zinc-600 text-xs font-black uppercase tracking-[0.4em] leading-loose">
              Usa la camera per l'analisi visiva immediata <br className="hidden md:block"/> o scrivi i dettagli per cercare tra milioni di frame
            </p>
          </div>
        )}

        {appState === AppState.HISTORY && (
          <div className="animate-in fade-in slide-in-from-bottom duration-700 max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
              <div>
                <h2 className="text-6xl font-black tracking-tighter mb-4 italic leading-none">I TUOI SCAN</h2>
                <p className="text-zinc-600 font-black uppercase tracking-[0.3em] text-[10px]">La tua memoria cinematografica digitale</p>
              </div>
              {history.length > 0 && (
                <button 
                  onClick={clearHistory} 
                  className="flex items-center gap-2 text-red-600/50 hover:text-red-500 transition-colors font-black text-[10px] uppercase tracking-widest bg-red-900/10 px-6 py-3 rounded-full border border-red-900/20"
                >
                  <Trash2 size={16} /> Cancella Cronologia
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="py-32 text-center bg-zinc-900/20 rounded-[4rem] border border-white/5 backdrop-blur-xl">
                <div className="w-24 h-24 bg-zinc-900 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                   <Clapperboard size={40} className="text-zinc-800" />
                </div>
                <p className="text-zinc-600 font-black uppercase tracking-[0.4em] text-xs mb-10">Cronologia vuota. Inizia a scoprire.</p>
                <button 
                  onClick={() => setAppState(AppState.IDLE)}
                  className="bg-blue-600 text-white font-black px-12 py-5 rounded-full hover:bg-blue-500 transition-all shadow-2xl shadow-blue-600/30"
                >
                  NUOVO SCAN
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {history.map((movie) => (
                  <div 
                    key={movie.id}
                    onClick={() => { setCurrentResult(movie); setAppState(AppState.RESULT); }}
                    className="p-10 bg-zinc-900/30 hover:bg-zinc-800/50 rounded-[3rem] border border-white/5 cursor-pointer transition-all duration-500 hover:scale-[1.03] group flex flex-col justify-between shadow-lg"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-8">
                        <div className="p-4 bg-blue-600 rounded-[1.5rem] group-hover:rotate-12 transition-transform duration-500 shadow-xl">
                          <Film className="text-white" size={28} />
                        </div>
                        <span className="text-zinc-700 text-[10px] font-black uppercase tracking-widest">
                          {new Date(movie.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-4xl font-black mb-3 group-hover:text-blue-500 transition-colors leading-[0.9] tracking-tighter">
                        {movie.title}
                      </h3>
                      {movie.sceneTitle && (
                        <p className="text-blue-500/80 text-[11px] font-black uppercase tracking-[0.1em] mb-6 line-clamp-1 italic">
                          {movie.sceneTitle}
                        </p>
                      )}
                      <p className="text-zinc-600 text-sm font-bold mb-8">
                        {movie.year} • {movie.director}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/5 pt-8">
                      <div className="px-5 py-2 bg-zinc-800/50 rounded-2xl text-[10px] text-zinc-500 font-black uppercase border border-white/5">
                        {movie.genre}
                      </div>
                      <ArrowRight size={24} className="text-zinc-800 group-hover:text-blue-500 group-hover:translate-x-2 transition-all duration-500" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {appState === AppState.ERROR && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center max-w-md mx-auto">
            <div className="w-28 h-28 bg-red-600/10 rounded-[2.5rem] flex items-center justify-center text-red-600 mb-10 border border-red-600/20 shadow-2xl">
              <Trash2 size={48} />
            </div>
            <h2 className="text-4xl font-black mb-6 tracking-tighter leading-none">Qualcosa non ha funzionato</h2>
            <p className="text-zinc-600 mb-12 font-bold leading-relaxed">{errorMessage}</p>
            <button 
              onClick={() => setAppState(AppState.IDLE)}
              className="bg-white text-black font-black px-14 py-6 rounded-[2.5rem] hover:bg-zinc-200 transition-all shadow-2xl active:scale-95"
            >
              RIPROVA
            </button>
          </div>
        )}
      </main>

      {/* Overlays */}
      {appState === AppState.SCANNING && (
        <ScannerView 
          isScanning={true} 
          onCapture={(base64) => handleRecognition(base64)}
          onClose={() => setAppState(AppState.IDLE)}
        />
      )}

      {currentResult && appState === AppState.RESULT && (
        <ResultView 
          movie={currentResult} 
          onClose={() => { setAppState(AppState.IDLE); setCurrentResult(null); }} 
        />
      )}

      {/* Fixed Action Button for quick scan */}
      {appState === AppState.IDLE && (
        <div className="fixed bottom-14 left-0 right-0 flex justify-center z-30 px-8">
          <button 
            onClick={() => setAppState(AppState.SCANNING)}
            className="flex items-center gap-5 bg-white text-black px-12 py-7 rounded-full shadow-[0_30px_90px_-15px_rgba(255,255,255,0.4)] font-black tracking-[0.2em] uppercase text-xs transition-all duration-500 active:scale-95 group border border-white/20"
          >
            <ScanLine size={28} className="group-hover:scale-125 transition-transform duration-500" />
            AVVIA CAMERA
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
