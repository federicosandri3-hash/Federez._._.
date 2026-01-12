
/**
 * IMPORTANTE: In CodePen, apri SETTINGS -> JAVASCRIPT -> PREPROCESSOR e seleziona BABEL.
 */

import React, { useState, useEffect, useCallback, useRef } from 'https://esm.sh/react@19.2.3';
import ReactDOM from 'https://esm.sh/react-dom@19.2.3/client';
import { GoogleGenAI, Type } from 'https://esm.sh/@google/genai@1.35.0';
import { 
  History, Film, ScanLine, Type as TypeIcon, Send, Trash2, 
  ArrowRight, Clapperboard, Camera, X, Loader2, Share2, 
  PlayCircle, Star, Info, Calendar, User 
} from 'https://esm.sh/lucide-react@0.474.0';

// Gestione sicura della chiave API per evitare crash in CodePen
const getApiKey = () => {
  try {
    return process.env.API_KEY || '';
  } catch (e) {
    return '';
  }
};

const AppState = {
  IDLE: 'IDLE',
  SCANNING: 'SCANNING',
  RESULT: 'RESULT',
  HISTORY: 'HISTORY',
  ERROR: 'ERROR'
};

const ai = new GoogleGenAI({ apiKey: getApiKey() });

const movieSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    year: { type: Type.STRING },
    director: { type: Type.STRING },
    genre: { type: Type.STRING },
    summary: { type: Type.STRING },
    actors: { type: Type.ARRAY, items: { type: Type.STRING } },
    confidence: { type: Type.NUMBER },
    sceneTitle: { type: Type.STRING },
    sceneSummary: { type: Type.STRING },
    sceneMoment: { type: Type.STRING }
  },
  required: ["title", "year", "director", "genre", "summary", "actors", "confidence", "sceneTitle", "sceneSummary"]
};

const recognizeMovie = async (base64Image, textDescription) => {
  const parts = [];
  if (base64Image) {
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: base64Image } });
  }
  const prompt = textDescription 
    ? `Identifica il film e la scena descritta: "${textDescription}". Rispondi in italiano.`
    : "Identifica il film e la scena in questa immagine. Rispondi in italiano.";
  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: movieSchema,
      temperature: 0.1,
    }
  });

  const data = JSON.parse(response.text);
  return { ...data, id: crypto.randomUUID(), timestamp: Date.now() };
};

const ScannerView = ({ onCapture, isScanning, onClose }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let stream;
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 } },
          audio: false
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        setError("Permessi fotocamera negati.");
      }
    }
    start();
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, []);

  const capture = () => {
    if (!canvasRef.current || !videoRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    onCapture(canvas.toDataURL('image/jpeg', 0.8).split(',')[1]);
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="absolute top-8 left-8 right-8 flex justify-between z-20">
        <button onClick={onClose} className="p-4 bg-black/40 backdrop-blur-xl rounded-full text-white border border-white/10"><X size={24}/></button>
      </div>
      <div className="flex-1 relative bg-black overflow-hidden">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-90"/>
        <canvas ref={canvasRef} className="hidden" />
        <div className="absolute inset-0 flex items-center justify-center p-10">
          <div className="w-full h-full max-w-2xl max-h-[60vh] border-2 border-white/10 rounded-[2rem] relative">
            <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-blue-500 rounded-tl-[2rem] -m-1"></div>
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-blue-500 rounded-br-[2rem] -m-1"></div>
            {isScanning && <div className="scanning-line"></div>}
          </div>
        </div>
      </div>
      <div className="p-12 bg-black flex flex-col items-center">
        {error ? <p className="text-red-500 mb-4 font-bold">{error}</p> : (
          <button onClick={capture} disabled={isScanning} className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${isScanning ? 'bg-zinc-800' : 'bg-blue-600 shazam-pulse'}`}>
            {isScanning ? <Loader2 className="animate-spin text-blue-500" size={32}/> : <Camera className="text-white" size={40}/>}
          </button>
        )}
      </div>
    </div>
  );
};

const ResultView = ({ movie, onClose }) => (
  <div className="fixed inset-0 bg-black/95 backdrop-blur-3xl z-[60] overflow-y-auto p-6 md:p-12 animate-in fade-in slide-in-from-bottom duration-500">
    <div className="max-w-2xl mx-auto min-h-screen">
      <div className="flex justify-end mb-8"><button onClick={onClose} className="p-4 bg-zinc-900 rounded-full border border-white/5"><X/></button></div>
      <div className="flex items-center gap-2 text-blue-500 font-black text-[10px] uppercase mb-4 tracking-widest"><Star size={14} fill="currentColor"/> {(movie.confidence * 100).toFixed(0)}% MATCH</div>
      <h1 className="text-5xl md:text-7xl font-black mb-8 leading-[0.85] tracking-tighter">{movie.title}</h1>
      <div className="flex flex-wrap gap-2 mb-10">
        <span className="px-4 py-2 bg-zinc-900 rounded-full text-xs font-bold border border-white/5">{movie.year}</span>
        <span className="px-4 py-2 bg-zinc-900 rounded-full text-xs font-bold border border-white/5">{movie.genre}</span>
        <span className="px-4 py-2 bg-zinc-900 rounded-full text-xs font-bold border border-white/5">{movie.director}</span>
      </div>
      {movie.sceneTitle && (
        <div className="mb-10 p-8 bg-blue-600/5 rounded-[2rem] border border-blue-500/20">
          <h3 className="text-blue-500 text-[10px] font-black uppercase mb-4 flex items-center gap-2"><Clapperboard size={16}/> SCENA IDENTIFICATA</h3>
          <h4 className="text-2xl font-black mb-4">{movie.sceneTitle}</h4>
          <p className="text-zinc-400 text-lg leading-relaxed mb-4 italic">"{movie.sceneSummary}"</p>
          <span className="px-4 py-2 bg-blue-500/10 text-blue-400 text-[10px] font-black rounded-xl uppercase tracking-widest">{movie.sceneMoment}</span>
        </div>
      )}
      <div className="mb-10 p-8 bg-zinc-900/40 rounded-[2rem] border border-white/5">
         <h3 className="text-zinc-500 text-[10px] font-black uppercase mb-4 flex items-center gap-2"><Info size={16}/> TRAMA</h3>
         <p className="text-zinc-200 text-xl font-bold">{movie.summary}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-20">
        <button className="bg-blue-600 font-black py-5 rounded-[2rem] shadow-xl shadow-blue-600/20 active:scale-95 transition-all">TRAILER</button>
        <button className="bg-zinc-900 font-black py-5 rounded-[2rem] border border-white/10 active:scale-95 transition-all">SHARE</button>
      </div>
    </div>
  </div>
);

const App = () => {
  const [state, setState] = useState(AppState.IDLE);
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [desc, setDesc] = useState('');

  useEffect(() => {
    try {
      const h = localStorage.getItem('cinesnap_h');
      if (h) setHistory(JSON.parse(h));
    } catch (e) { console.error(e); }
  }, []);

  const handleRecognize = async (base64, text) => {
    setState(AppState.SCANNING);
    try {
      const res = await recognizeMovie(base64, text);
      setResult(res);
      setHistory(prev => {
        const newH = [res, ...prev].slice(0, 20);
        localStorage.setItem('cinesnap_h', JSON.stringify(newH));
        return newH;
      });
      setState(AppState.RESULT);
      setDesc('');
    } catch (e) {
      console.error(e);
      setState(AppState.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12">
      <nav className="fixed top-0 left-0 w-full p-6 flex justify-between items-center z-40 bg-black/50 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-3 font-black text-2xl tracking-tighter italic cursor-pointer" onClick={() => setState(AppState.IDLE)}>
          <div className="bg-blue-600 p-2 rounded-lg"><Film size={20}/></div> CINESNAP
        </div>
        <button onClick={() => setState(AppState.HISTORY)} className={`p-3 rounded-xl transition-all ${state === AppState.HISTORY ? 'bg-blue-600' : 'bg-zinc-900'}`}>
          <History size={20}/>
        </button>
      </nav>

      <main className="pt-32 flex flex-col items-center">
        {state === AppState.IDLE && (
          <div className="w-full max-w-2xl flex flex-col items-center text-center">
            <button onClick={() => setState(AppState.SCANNING)} className="w-48 h-48 md:w-56 md:h-56 bg-blue-600 rounded-full flex flex-col items-center justify-center shazam-pulse mb-12 border-[12px] border-white/5 transition-transform active:scale-90">
              <ScanLine size={60} className="mb-2 text-white"/>
              <span className="text-[10px] font-black uppercase tracking-widest text-white">Identifica</span>
            </button>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-10 leading-none">Ogni scena ha un nome.</h1>
            <form onSubmit={e => {e.preventDefault(); if(desc.trim()) handleRecognize(null, desc)}} className="w-full flex items-center bg-zinc-900/50 rounded-[2.5rem] p-2 border border-white/10 mb-8 backdrop-blur-md">
               <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Descrivi la scena... (es. Matrix proiettili)" className="flex-1 bg-transparent px-6 py-4 outline-none font-bold text-lg"/>
               <button type="submit" className="bg-blue-600 p-4 rounded-[2rem] hover:bg-blue-500 transition-colors"><Send size={22}/></button>
            </form>
          </div>
        )}

        {state === AppState.HISTORY && (
          <div className="w-full max-w-4xl animate-in fade-in slide-in-from-bottom duration-500">
             <h2 className="text-4xl font-black mb-8 italic">CRONOLOGIA</h2>
             {history.length === 0 ? <p className="text-zinc-600">Nessuno scan effettuato.</p> : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {history.map(m => (
                   <div key={m.id} onClick={() => {setResult(m); setState(AppState.RESULT)}} className="p-8 bg-zinc-900/40 rounded-[2.5rem] border border-white/5 flex flex-col justify-between hover:bg-zinc-800/60 transition-all cursor-pointer group">
                     <div>
                       <h3 className="text-2xl font-black mb-2 group-hover:text-blue-500 transition-colors">{m.title}</h3>
                       <p className="text-blue-500/70 text-xs font-black uppercase tracking-widest mb-4 line-clamp-1">{m.sceneTitle}</p>
                     </div>
                     <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
                       <span className="text-zinc-600 text-[10px] font-bold">{m.year}</span>
                       <ArrowRight size={18} className="text-zinc-700 group-hover:text-white transition-all group-hover:translate-x-1"/>
                     </div>
                   </div>
                 ))}
               </div>
             )}
          </div>
        )}

        {state === AppState.ERROR && (
          <div className="text-center py-20">
            <h2 className="text-3xl font-black mb-6">Ops! Qualcosa è andato storto</h2>
            <button onClick={() => setState(AppState.IDLE)} className="bg-white text-black font-black px-10 py-4 rounded-full hover:bg-zinc-200 transition-all">RIPROVA</button>
          </div>
        )}
      </main>

      {state === AppState.SCANNING && <ScannerView onCapture={b => handleRecognize(b)} isScanning={true} onClose={() => setState(AppState.IDLE)}/>}
      {state === AppState.RESULT && result && <ResultView movie={result} onClose={() => setState(AppState.IDLE)}/>}
      
      {state === AppState.IDLE && (
        <div className="fixed bottom-10 left-0 right-0 flex justify-center z-30">
          <button onClick={() => setState(AppState.SCANNING)} className="bg-white text-black px-12 py-5 rounded-full font-black text-xs tracking-[0.2em] uppercase flex items-center gap-3 shadow-[0_20px_50px_rgba(0,0,0,0.5)] active:scale-95 transition-all">
            <Camera size={20}/> CAMERA
          </button>
        </div>
      )}
    </div>
  );
};

// Rendering React
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
