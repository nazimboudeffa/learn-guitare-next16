"use client";

import { useState, useRef } from "react";
import Link from "next/link";

export default function Metronome() {
  const [bpm, setBpm] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [tick, setTick] = useState(0);

  function start() {
    if (intervalRef.current) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setTick(t => t + 1);
    }, 60000 / bpm);
  }

  function stop() {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  function handleBpmChange(e: React.ChangeEvent<HTMLInputElement>) {
    setBpm(Number(e.target.value));
    if (isRunning) {
      stop();
      setTimeout(start, 100);
    }
  }

  return (
    <main style={{ padding: 32, minHeight: '100vh', background: 'var(--background)' }}>
      <div className="card">
        <Link href="/exercices" style={{ color: 'var(--primary)', fontSize: 16, marginTop: 32, display: "inline-block" }}>
          ← Retour exercices
        </Link>
        <h1 style={{ fontSize: 28, marginBottom: 24, color: 'var(--primary)' }}>Métronome</h1>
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
        <div style={{ margin: "32px 0" }}>
          <div style={{
            width: 80,
            height: 80,
            borderRadius: "50%",
            background: isRunning ? (tick % 2 === 0 ? "var(--primary)" : "var(--accent)") : "var(--surface-alt)",
            margin: "0 auto",
            transition: "background 0.1s"
          }} />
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
      </div>
    </main>
  );
}
