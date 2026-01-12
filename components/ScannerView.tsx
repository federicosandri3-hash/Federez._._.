
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, X, Loader2 } from 'lucide-react';

interface ScannerViewProps {
  onCapture: (base64: string) => void;
  isScanning: boolean;
  onClose: () => void;
}

const ScannerView: React.FC<ScannerViewProps> = ({ onCapture, isScanning, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError("Permessi fotocamera negati. Controlla le impostazioni del browser.");
      console.error(err);
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || isScanning) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
      onCapture(base64);
    }
  }, [onCapture, isScanning]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col animate-in fade-in duration-300">
      <div className="absolute top-8 left-8 right-8 flex justify-between items-center z-20">
        <button 
          onClick={onClose}
          className="p-4 bg-black/40 backdrop-blur-2xl rounded-full text-white hover:bg-white/10 transition-all border border-white/10"
        >
          <X size={28} />
        </button>
        <div className="text-white font-black tracking-widest uppercase text-[10px] bg-blue-600/70 px-6 py-2.5 rounded-full backdrop-blur-2xl shadow-2xl border border-white/20">
          {isScanning ? "Analisi AI in corso..." : "Inquadra il film"}
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden bg-black">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover opacity-90"
        />
        <canvas ref={canvasRef} className="hidden" />
        
        <div className="absolute inset-0 border-[30px] md:border-[80px] border-black/50 pointer-events-none flex items-center justify-center">
          <div className="w-full h-full max-w-3xl max-h-[65vh] border-2 border-white/10 rounded-[3rem] relative shadow-[0_0_100px_rgba(0,0,0,0.8)]">
            <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-blue-500 -mt-1 -ml-1 rounded-tl-[3rem]"></div>
            <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-blue-500 -mt-1 -mr-1 rounded-tr-[3rem]"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-blue-500 -mb-1 -ml-1 rounded-bl-[3rem]"></div>
            <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-blue-500 -mb-1 -mr-1 rounded-br-[3rem]"></div>
            {isScanning && <div className="scanning-line" />}
          </div>
        </div>
      </div>

      <div className="p-12 bg-black flex flex-col items-center">
        {error ? (
          <p className="text-red-400 text-center font-bold mb-4 bg-red-900/20 px-6 py-3 rounded-2xl">{error}</p>
        ) : (
          <button 
            disabled={isScanning}
            onClick={captureFrame}
            className={`w-28 h-28 rounded-full flex items-center justify-center transition-all shadow-[0_0_50px_rgba(37,99,235,0.3)] ${
              isScanning ? 'bg-zinc-900' : 'bg-blue-600 hover:bg-blue-500 active:scale-90 shazam-pulse'
            }`}
          >
            {isScanning ? <Loader2 size={40} className="text-blue-500 animate-spin" /> : <Camera size={44} className="text-white" />}
          </button>
        )}
        <p className="mt-8 text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">
          {isScanning ? "Sto identificando la scena..." : "Scansiona per iniziare"}
        </p>
      </div>
    </div>
  );
};

export default ScannerView;
