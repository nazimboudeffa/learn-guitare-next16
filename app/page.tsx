
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { PitchDetector } from "pitchy";


const noteNamesEN = [
  "C", "C#", "D", "D#", "E", "F",
  "F#", "G", "G#", "A", "A#", "B"
];

function frequencyToNoteName(freq: number) {
  const note = 12 * (Math.log2(freq / 440)) + 69;
  const index = Math.round(note) % 12;
  const octave = Math.floor(Math.round(note) / 12) - 1;
  return noteNamesEN[index] + octave;
}

export default function Home() {
  const [note, setNote] = useState("—");
  const [frequency, setFrequency] = useState<number | null>(null);
  const [clarity, setClarity] = useState<number | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isListeningRef = useRef(isListening);
  // Synchronise la ref avec l'état à chaque rendu
  useEffect(() => { isListeningRef.current = isListening; }, [isListening]);

  async function start() {
    setError(null);
    setIsListening(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(stream);
      const audioContext = new AudioContext();
      setAudioContext(audioContext);
      const source = audioContext.createMediaStreamSource(stream);

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;

      source.connect(analyser);

      const buffer = new Float32Array(analyser.fftSize);
      const detector = PitchDetector.forFloat32Array(buffer.length);

      function loop() {
        analyser.getFloatTimeDomainData(buffer);
        const [pitch, clarityValue] = detector.findPitch(buffer, audioContext.sampleRate);
        // Debug : log les valeurs détectées
        console.log("pitch:", pitch, "clarity:", clarityValue);

        if (pitch && clarityValue > 0.95) {
          setNote(frequencyToNoteName(pitch));
          setFrequency(Math.round(pitch));
          setClarity(clarityValue);
        } else {
          setNote("—");
          setFrequency(null);
          setClarity(clarityValue);
        }

        if (isListeningRef.current) requestAnimationFrame(loop);
      }

      loop();
    } catch {
      setIsListening(false);
      setError("Impossible d'accéder au micro. Vérifiez les permissions du navigateur.");
    }
  }

  function stop() {
    setIsListening(false);
    if (audioContext) {
      audioContext.close();
      setAudioContext(null);
    }
    if (stream) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      setStream(null);
    }
  }

  // Barre de clarté
  const clarityPercent = clarity ? Math.round(clarity * 100) : 0;
  let clarityColor = "#ccc";
  if (clarity && clarity > 0.95) clarityColor = "#4ade80"; // vert
  else if (clarity && clarity > 0.8) clarityColor = "#facc15"; // jaune
  else if (clarity && clarity > 0.5) clarityColor = "#f87171"; // rouge

  return (
    <main style={{
      padding: 20,
      minHeight: "100vh",
      background: "var(--background)"
    }}>
      <div className="card">

        <h1 style={{ fontSize: 28, marginBottom: 8, color: "var(--primary)" }}>🎸 Détecteur de note</h1>
        <p style={{ color: "#a1a1aa", marginBottom: 24 }}>Jouez une note de guitare devant le micro</p>
        {error && (
          <div style={{ color: "var(--danger)", marginBottom: 16, fontWeight: 600 }}>{error}</div>
        )}


        <div style={{ display: "flex", gap: 16, justifyContent: "center", marginBottom: 32 }}>
          <button
            onClick={start}
            disabled={isListening}
            style={{
              padding: "12px 32px",
              background: isListening ? "#4f46e5" : "#6366f1",
              color: "#fff",
              cursor: isListening ? "not-allowed" : "pointer",
              fontSize: 18
            }}
          >
            Démarrer
          </button>
          <button
            onClick={stop}
            disabled={isListening === false}
            style={{
              padding: "12px 32px",
              background: isListening ? "#ef4444" : "#334155",
              color: "#fff",
              cursor: isListening ? "pointer" : "not-allowed",
              fontSize: 18
            }}
          >
            Stop
          </button>
        </div>

        <div style={{ margin: "32px 0 16px" }}>
          <div
            className="mono"
            style={{
              fontSize: 64,
              fontWeight: 700,
              color: "var(--primary)",
              letterSpacing: 2,
              margin: '0 auto',
              textAlign: 'center',
              transition: 'background 0.2s',
              background: 'var(--surface-alt)',
              borderRadius: 8,
              minHeight: 80
            }}
          >
            {note}
          </div>
          <div
            className="mono"
            style={{
              fontSize: 22,
              color: "var(--foreground)",
              marginTop: 8,
              width: '10ch',
              margin: '8px auto 0',
              textAlign: 'center',
              background: 'var(--surface-alt)',
              borderRadius: 6,
              minHeight: 32
            }}
          >
            {frequency ? frequency : "—"} Hz
          </div>
        </div>

        <div style={{ margin: "16px 0 8px" }}>
          <div style={{
            height: 16,
            width: "100%",
            background: "#2226",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 1px 4px #0003"
          }}>
            <div style={{
              height: "100%",
              width: `${clarityPercent}%`,
              background: clarityColor,
              transition: "width 0.2s, background 0.2s"
            }} />
          </div>
          <div style={{ fontSize: 14, color: "#a1a1aa", marginTop: 4 }}>
            Clarté : {clarityPercent}%
          </div>
        </div>
        <Link href="/exercices" style={{
          display: "inline-block",
          marginBottom: 24,
          color: "var(--primary)",
          fontWeight: 600,
          fontSize: 18,
          border: "1px solid var(--primary)",
          borderRadius: 8,
          padding: "8px 20px"
        }}>
          Accéder aux exercices →
        </Link>
      </div>
    </main>
  );
}