"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";

export default function RythmeSimple() {
  const [bpm, setBpm] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const beats = [1, 0, 1, 0];
  const [feedback, setFeedback] = useState<string | null>(null);
  const [rmsValue, setRmsValue] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastDetectionRef = useRef<number>(0);

  useEffect(() => {
    if (!isRunning) return;
    let stopped = false;
    let analyser: AnalyserNode | null = null;
    let buffer: Float32Array | null = null;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioContext;
        const source = audioContext.createMediaStreamSource(stream);
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);
        buffer = new Float32Array(analyser.fftSize);
        function listen() {
          if (stopped || !analyser || !buffer) return;
          analyser.getFloatTimeDomainData(buffer);
          let sum = 0;
          for (const v of buffer) sum += v * v;
          const rms = Math.sqrt(sum / buffer.length);
          setRmsValue(rms);
          if (rms > 0.01) lastDetectionRef.current = Date.now();
          requestAnimationFrame(listen);
        }
        listen();
      } catch {
        setFeedback("Micro non accessible");
      }
    })();
    return () => {
      stopped = true;
      if (audioContextRef.current) audioContextRef.current.close();
      if (streamRef.current) for (const track of streamRef.current.getTracks()) track.stop();
    };
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    setFeedback(null);
    const beat = beats[currentBeat];
    const now = Date.now();
    const played = now - lastDetectionRef.current < 600;
    if (beat === 1) {
      if (played) setFeedback("Bravo !");
      else setFeedback("Joue sur le temps vert !");
    } else {
      if (played) setFeedback("Silence sur le temps rouge !");
      else setFeedback(null);
    }
  }, [currentBeat, isRunning]);

  function handleBpmChange(e: React.ChangeEvent<HTMLInputElement>) {
    setBpm(Number(e.target.value));
  }

  function start() {
    setIsRunning(true);
    setCurrentBeat(0);
    setFeedback(null);
  }

  function stop() {
    setIsRunning(false);
    setFeedback(null);
    setCurrentBeat(0);
    if (audioContextRef.current) audioContextRef.current.close();
    if (streamRef.current) for (const track of streamRef.current.getTracks()) track.stop();
  }

  return (
    <main style={{ padding: 32, minHeight: '100vh', background: 'var(--background)' }}>
      <div className="card">
        <Link href="/exercices" style={{ color: 'var(--primary)', fontSize: 16, marginTop: 32, display: "inline-block" }}>
          ← Retour exercices
        </Link>
        <h1 style={{ fontSize: 28, marginBottom: 24, color: 'var(--primary)' }}>Rythme simple</h1>
        <label style={{ fontSize: 18 }}>
          Tempo (BPM) :
          <input
            type="number"
            min={30}
            max={240}
            value={bpm}
            onChange={handleBpmChange}
            style={{ marginLeft: 12, fontSize: 18, width: 70 }}
          />
        </label>
        <div style={{ margin: "32px 0", display: "flex", gap: 16, justifyContent: "center" }}>
          {beats.map((b, i) => {
            let bg = "var(--surface-alt)";
            if (i === currentBeat) bg = b ? "var(--success)" : "var(--danger)";
            return (
              <div
                key={"beat-" + i}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: bg,
                  border: b ? "2px solid var(--primary)" : "2px solid var(--danger)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 20,
                  color: i === currentBeat ? "#fff" : "var(--primary)",
                  transition: "background 0.1s"
                }}
              >
                {b ? "●" : "○"}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
          <button
            onClick={start}
            disabled={isRunning}
            style={{
              padding: "10px 28px",
              background: isRunning ? "#4f46e5" : "#6366f1",
              color: "#fff",
              cursor: isRunning ? "not-allowed" : "pointer",
              fontSize: 18
            }}
          >
            Démarrer
          </button>
          <button
            onClick={stop}
            disabled={!isRunning}
            style={{
              padding: "10px 28px",
              background: !isRunning ? "#334155" : "#ef4444",
              color: "#fff",
              cursor: !isRunning ? "not-allowed" : "pointer",
              fontSize: 18
            }}
          >
            Stop
          </button>
        </div>
        <div style={{ marginTop: 32, color: feedback === "Bravo !" ? "var(--success)" : feedback ? "var(--danger)" : "#a1a1aa", fontSize: 18, minHeight: 32, fontWeight: 600, textAlign: "center" }}>
          {feedback ? feedback : "Jouez sur les temps verts, restez silencieux sur les rouges."}
          <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>RMS détecté : {rmsValue.toFixed(4)}</div>
        </div>
      </div>
    </main>
  );
}