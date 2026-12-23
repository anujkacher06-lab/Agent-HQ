import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, Send, Sparkles, X } from 'lucide-react';

interface VoiceModalProps {
  open: boolean;
  agentName: string;
  accentColor: string;
  onClose: () => void;
  onSendTranscript: (text: string) => void;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

const BAR_COUNT = 28;

export function VoiceModal({
  open,
  agentName,
  accentColor,
  onClose,
  onSendTranscript,
}: VoiceModalProps) {
  const [status, setStatus] = useState<'listening' | 'paused' | 'unsupported'>('listening');
  const [transcript, setTranscript] = useState('');
  const [errorNote, setErrorNote] = useState<string | null>(null);
  const [levels, setLevels] = useState<number[]>(() =>
    Array.from({ length: BAR_COUNT }, () => 0.2),
  );

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;

    setTranscript('');
    setErrorNote(null);
    setStatus('listening');

    // Web Speech API setup
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setStatus('unsupported');
      setErrorNote('Web Speech API is unavailable in this browser. Try a simulated phrase below.');
    } else {
      try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i++) {
            combined += event.results[i][0].transcript;
          }
          setTranscript(combined.trim());
        };

        rec.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setStatus('paused');
            setErrorNote('Microphone access blocked. Allow mic permission or use a sample phrase.');
          }
        };

        rec.onend = () => {
          // Keep clean paused state when ended naturally
          setStatus((s) => (s === 'listening' ? 'paused' : s));
        };

        rec.start();
        recognitionRef.current = rec;
      } catch {
        setStatus('paused');
        setErrorNote('Could not start voice recognition automatically.');
      }
    }

    // Live audio waveform via Web Audio API (falls back smoothly if mic denied)
    let cancelled = false;
    let analyser: AnalyserNode | null = null;
    let freqData: Uint8Array | null = null;

    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          const ctx = new AudioContext();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          src.connect(analyser);
          freqData = new Uint8Array(analyser.frequencyBinCount);
        })
        .catch(() => {
          // Silently fall back to smooth animated synth waveform
        });
    }

    const tick = (now: number) => {
      if (cancelled) return;
      if (analyser && freqData) {
        analyser.getByteFrequencyData(freqData as Uint8Array<ArrayBuffer>);
        const next: number[] = [];
        for (let i = 0; i < BAR_COUNT; i++) {
          const idx = Math.floor((i / BAR_COUNT) * freqData.length);
          const v = Math.max(0.14, freqData[idx] / 255);
          next.push(v);
        }
        setLevels(next);
      } else {
        const t = now * 0.004;
        const next = Array.from({ length: BAR_COUNT }, (_, i) => {
          const centerWeight = 1 - Math.abs(i - BAR_COUNT / 2) / (BAR_COUNT / 2);
          const wave =
            0.22 +
            Math.abs(Math.sin(t * 1.4 + i * 0.42)) * 0.48 * centerWeight +
            Math.abs(Math.cos(t * 2.1 - i * 0.25)) * 0.22;
          return Math.min(1, wave);
        });
        setLevels(next);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [open]);

  const toggleListen = () => {
    const rec = recognitionRef.current;
    if (!rec) return;
    if (status === 'listening') {
      rec.stop();
      setStatus('paused');
    } else {
      try {
        rec.start();
        setStatus('listening');
        setErrorNote(null);
      } catch {
        // already started
      }
    }
  };

  const avgEnergy = levels.reduce((sum, v) => sum + v, 0) / levels.length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020612]/72 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md glass-panel p-6 flex flex-col items-center text-center relative overflow-hidden"
            style={{ borderColor: `${accentColor}55` }}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3.5 right-3.5 h-8 w-8 rounded-xl flex items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Close voice mode"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Status badge */}
            <div className="flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/10 px-3 py-1 mb-6">
              <span
                className={`h-2 w-2 rounded-full ${
                  status === 'listening' ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'
                }`}
                style={{
                  boxShadow:
                    status === 'listening' ? '0 0 10px #4ade80' : '0 0 8px #facc15',
                }}
              />
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-200">
                {status === 'listening'
                  ? 'Listening'
                  : status === 'unsupported'
                    ? 'Voice Preview'
                    : 'Paused'}
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-[11px] text-slate-300">{agentName}</span>
            </div>

            {/* Glowing pulsing orb */}
            <div className="relative flex h-36 w-36 items-center justify-center mb-6">
              <motion.div
                animate={{
                  scale: status === 'listening' ? 1.18 + avgEnergy * 0.35 : 1,
                  opacity: status === 'listening' ? 0.32 + avgEnergy * 0.25 : 0.16,
                }}
                transition={{ duration: 0.12 }}
                className="absolute inset-0 rounded-full blur-2xl"
                style={{ backgroundColor: accentColor }}
              />
              <motion.div
                animate={{
                  scale: status === 'listening' ? [1, 1.24, 1] : 1,
                  opacity: status === 'listening' ? [0.45, 0.1, 0.45] : 0.15,
                }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-2 rounded-full border"
                style={{ borderColor: accentColor }}
              />
              <motion.div
                animate={{
                  scale: 0.94 + avgEnergy * 0.22,
                }}
                transition={{ duration: 0.1 }}
                className="relative h-24 w-24 rounded-full flex items-center justify-center border border-white/30"
                style={{
                  background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${accentColor} 42%, #0f172a 100%)`,
                  boxShadow: `0 0 42px ${accentColor}aa, inset 0 0 18px rgba(255,255,255,0.45)`,
                }}
              >
                {status === 'listening' ? (
                  <Mic className="h-8 w-8 text-white drop-shadow" />
                ) : (
                  <MicOff className="h-8 w-8 text-white/85 drop-shadow" />
                )}
              </motion.div>
            </div>

            {/* Live Waveform */}
            <div className="flex items-center justify-center gap-[3px] h-12 w-full px-4 mb-5">
              {levels.map((lvl, i) => (
                <div
                  key={i}
                  className="w-[4px] rounded-full transition-all duration-75"
                  style={{
                    height: `${Math.max(14, (status === 'listening' ? lvl : 0.16) * 100)}%`,
                    backgroundColor: accentColor,
                    opacity: status === 'listening' ? 0.45 + lvl * 0.55 : 0.28,
                    boxShadow: status === 'listening' && lvl > 0.55 ? `0 0 8px ${accentColor}` : 'none',
                  }}
                />
              ))}
            </div>

            {/* Transcript box */}
            <div className="w-full min-h-[56px] rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-left mb-3">
              {transcript ? (
                <p className="text-sm text-white leading-relaxed">{transcript}</p>
              ) : (
                <p className="text-xs text-slate-500">
                  Speak naturally… try saying &ldquo;Edit 3 clips&rdquo; or &ldquo;Draft Thursday hooks&rdquo;.
                </p>
              )}
            </div>

            {errorNote && (
              <p className="text-[10.5px] text-amber-300/90 mb-3 leading-snug">{errorNote}</p>
            )}

            {/* Quick sample phrase buttons for instant testing */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-5">
              {['Edit 3 clips', 'Summarize progress', 'Draft 5 hooks'].map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => setTranscript(phrase)}
                  className="flex items-center gap-1 rounded-full bg-white/[0.05] hover:bg-white/12 border border-white/10 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors"
                >
                  <Sparkles className="h-3 w-3 text-sky-400" />
                  {phrase}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={toggleListen}
                disabled={status === 'unsupported'}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/12 disabled:opacity-40 border border-white/10 py-2.5 text-xs font-medium text-slate-200 transition-colors"
              >
                {status === 'listening' ? (
                  <>
                    <MicOff className="h-3.5 w-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" />
                    Resume
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={!transcript.trim()}
                onClick={() => {
                  const text = transcript.trim();
                  if (!text) return;
                  onSendTranscript(text);
                  onClose();
                }}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold text-white transition-all disabled:opacity-40"
                style={{
                  backgroundColor: accentColor,
                  boxShadow: transcript.trim() ? `0 0 20px ${accentColor}66` : 'none',
                }}
              >
                <Send className="h-3.5 w-3.5" />
                Send to {agentName}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
