"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";

const noteNamesEN = [
  "C", "C#", "D", "D#", "E", "F",
  "F#", "G", "G#", "A", "A#", "B"
];

function getRandomNote() {
  const index = Math.floor(Math.random() * noteNamesEN.length);
  const octave = Math.floor(Math.random() * 2) + 3; // 3 ou 4
  return noteNamesEN[index] + octave;
}

function parseNote(note: string) {
  // Ex: "A4" => {name: "A", octave: 4}
  const match = note.match(/^([A-G]#?)(\d)$/);
  if (!match) return null;
  return { name: match[1], octave: parseInt(match[2], 10) };
}

export default function NoteSuivie() {
  const [targetNote, setTargetNote] = useState(getRandomNote());
  const [detectedNote, setDetectedNote] = useState("—");
  const [success, setSuccess] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<any>(null);

  useEffect(() => {
    if (!isListening) return;
    let stopped = false;
    async function listen() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const audioContext = new window.AudioContext();
        audioContextRef.current = audioContext;
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);
        const buffer = new Float32Array(analyser.fftSize);
        const { PitchDetector } = await import("pitchy");
        detectorRef.current = PitchDetector.forFloat32Array(buffer.length);
        function loop() {
          if (stopped) return;
          analyser.getFloatTimeDomainData(buffer);
          const [pitch, clarity] = detectorRef.current.findPitch(buffer, audioContext.sampleRate);
          if (pitch && clarity > 0.95) {
            // Convert pitch to note
            const note = frequencyToNoteName(pitch);
            setDetectedNote(note);
            if (note === targetNote) setSuccess(true);
            else setSuccess(false);
          } else {
            setDetectedNote("—");
            setSuccess(false);
          }
          if (isListening) requestAnimationFrame(loop);
        }
        loop();
      } catch {
        setDetectedNote("—");
      }
    }
    listen();
    return () => {
      stopped = true;
      if (audioContextRef.current) audioContextRef.current.close();
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, [isListening, targetNote]);

  function frequencyToNoteName(freq: number) {
    const note = 12 * (Math.log2(freq / 440)) + 69;
    const index = Math.round(note) % 12;
    const octave = Math.floor(Math.round(note) / 12) - 1;
    return noteNamesEN[index] + octave;
  }

  function start() {
    setIsListening(true);
    setSuccess(false);
    setDetectedNote("—");
  }
  function stop() {
    setIsListening(false);
    setSuccess(false);
    setDetectedNote("—");
  }
  function nextNote() {
    setTargetNote(getRandomNote());
    setSuccess(false);
    setDetectedNote("—");
  }

  return (
    <main style={{ padding: 32, minHeight: '100vh', background: 'var(--background)' }}>
      <div className="card">
        <Link href="/exercices" style={{ color: 'var(--primary)', fontSize: 16, marginTop: 32, display: "inline-block" }}>← Retour exercices</Link>
        <h1 style={{ fontSize: 28, marginBottom: 24, color: 'var(--primary)' }}>Jouer la note affichée</h1>
        <div style={{ marginBottom: 24 }}>
          <span style={{ fontSize: 22 }}>Note à jouer :</span>
          <div style={{
            fontSize: 48,
            fontWeight: 700,
            color: success ? "var(--success)" : "var(--primary)",
            margin: "12px 0",
            width: '7ch',
            minHeight: 60,
            background: 'var(--surface-alt)',
            borderRadius: 8,
            textAlign: 'center',
            fontFamily: 'monospace',
            display: 'inline-block'
          }}>{targetNote}</div>
        </div>
        <div style={{ marginBottom: 24 }}>
          <span style={{ fontSize: 18 }}>Note détectée :</span>
          <div style={{
            fontSize: 36,
            fontWeight: 600,
            color: detectedNote === targetNote && detectedNote !== "—" ? "var(--success)" : "var(--danger)",
            margin: "8px 0",
            width: '7ch',
            minHeight: 48,
            background: 'var(--surface-alt)',
            borderRadius: 8,
            textAlign: 'center',
            fontFamily: 'monospace',
            display: 'inline-block'
          }}>{detectedNote}</div>
        </div>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", marginBottom: 24 }}>
          <button
            onClick={start}
            disabled={isListening}
            style={{
              padding: "10px 28px",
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
            disabled={!isListening}
            style={{
              padding: "10px 28px",
              background: !isListening ? "#334155" : "#ef4444",
              color: "#fff",
              cursor: !isListening ? "not-allowed" : "pointer",
              fontSize: 18
            }}
          >
            Stop
          </button>
          <button
            onClick={nextNote}
            style={{
              padding: "10px 28px",
              background: "var(--accent)",
              color: "#222",
              cursor: "pointer",
              fontSize: 18
            }}
          >
            Nouvelle note
          </button>
        </div>
      </div>
    </main>
  );
}
