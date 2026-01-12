
import React from 'react';
import { MovieInfo } from '../types';
import { Share2, PlayCircle, Star, X, Clapperboard, Info, Calendar, User, Film } from 'lucide-react';

interface ResultViewProps {
  movie: MovieInfo;
  onClose: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ movie, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-3xl z-[60] overflow-y-auto pt-safe animate-in fade-in slide-in-from-bottom duration-700">
      <div className="max-w-2xl mx-auto min-h-screen flex flex-col p-6 md:p-12">
        <div className="flex justify-end mb-8">
          <button 
            onClick={onClose}
            className="p-4 bg-zinc-900/60 rounded-full text-white hover:bg-zinc-800 transition-all border border-white/10 shadow-xl"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 text-blue-500 font-black tracking-[0.2em] text-[10px] uppercase mb-4">
            <Star size={14} fill="currentColor" />
            {(movie.confidence * 100).toFixed(0)}% MATCH
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black mb-8 leading-[0.85] tracking-tighter">
            {movie.title}
          </h1>

          <div className="flex flex-wrap gap-2.5 mb-12">
            <div className="flex items-center gap-2 px-5 py-2 bg-zinc-900 rounded-2xl text-zinc-300 text-xs font-bold border border-white/5">
              <Calendar size={14} className="text-blue-500" /> {movie.year}
            </div>
            <div className="flex items-center gap-2 px-5 py-2 bg-zinc-900 rounded-2xl text-zinc-300 text-xs font-bold border border-white/5">
              <Film size={14} className="text-blue-500" /> {movie.genre}
            </div>
            <div className="flex items-center gap-2 px-5 py-2 bg-zinc-900 rounded-2xl text-zinc-300 text-xs font-bold border border-white/5">
              <User size={14} className="text-blue-500" /> {movie.director}
            </div>
          </div>

          {movie.sceneTitle && (
            <div className="mb-10 p-10 bg-blue-600/5 rounded-[3rem] border border-blue-500/30 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <Clapperboard size={120} />
              </div>
              <div className="relative z-10">
                <h3 className="text-blue-500 text-[10px] font-black uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                  <Clapperboard size={16} />
                  Dettagli Scena
                </h3>
                <h4 className="text-3xl font-black mb-5 text-white leading-tight">{movie.sceneTitle}</h4>
                <p className="text-zinc-300 text-xl leading-relaxed mb-8 font-medium italic">
                  "{movie.sceneSummary}"
                </p>
                {movie.sceneMoment && (
                  <span className="px-5 py-2.5 bg-blue-500/20 text-blue-400 text-[10px] font-black rounded-xl uppercase tracking-widest border border-blue-500/30 shadow-lg">
                    {movie.sceneMoment}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="mb-12 p-10 bg-zinc-900/40 rounded-[3rem] border border-white/5">
            <h3 className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
              <Info size={16} />
              Sinossi Film
            </h3>
            <p className="text-zinc-200 text-2xl leading-relaxed font-bold tracking-tight">
              {movie.summary}
            </p>
          </div>

          <div className="mb-16">
            <h3 className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.3em] mb-8">Cast Principale</h3>
            <div className="flex flex-wrap gap-4">
              {movie.actors.map((actor, idx) => (
                <div key={idx} className="bg-white/5 px-8 py-4 rounded-[1.5rem] text-white font-black text-sm border border-white/5 hover:bg-white/10 hover:scale-105 transition-all cursor-default">
                  {actor}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-20">
            <button className="flex items-center justify-center gap-4 bg-blue-600 hover:bg-blue-500 text-white font-black py-6 rounded-[2.5rem] transition-all shadow-2xl shadow-blue-600/30 active:scale-95">
              <PlayCircle size={28} />
              TRAILER
            </button>
            <button className="flex items-center justify-center gap-4 bg-zinc-900 hover:bg-zinc-800 text-white font-black py-6 rounded-[2.5rem] transition-all border border-white/10 active:scale-95">
              <Share2 size={28} />
              SHARE
            </button>
          </div>
        </div>

        <div className="py-12 border-t border-white/5 text-center">
          <p className="text-zinc-700 text-[10px] font-black uppercase tracking-[0.4em]">CineSnap Intelligence • {new Date(movie.timestamp).toLocaleDateString('it-IT')}</p>
        </div>
      </div>
    </div>
  );
};

export default ResultView;
