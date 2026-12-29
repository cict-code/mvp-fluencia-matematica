"use client";
import { narration } from "@/lib/pilot/speech";
import { useRef, useEffect, useState } from "react";
import { supportLabels } from "@/lib/pilot/exam";
import "./access.css";
const visible = ["large", "contrast", "still"] as const;
export function usePresentationControls(enabled = true) {
  const [showControls, setShowControls] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    function toggleControls(event: KeyboardEvent) {
      if (
        !event.ctrlKey || !event.shiftKey || event.altKey || event.metaKey ||
        event.key.toLowerCase() !== "l"
      ) return;
      event.preventDefault();
      if (!event.repeat) setShowControls((shown) => !shown);
    }
    window.addEventListener("keydown", toggleControls);
    return () => window.removeEventListener("keydown", toggleControls);
  }, [enabled]);
  return showControls;
}

export function Access({ id, supports }: { id: string; supports: string[] }) {
  const [settings, update] = useState(supports);
  const showControls = usePresentationControls();
  const key = "apoios:v1:" + id;
  useEffect(() => {
    const handle = setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null");
        if (Array.isArray(saved))
          update(saved.filter((v) => visible.includes(v)));
      } catch {}
    }, 0);
    return () => clearTimeout(handle);
  }, [key]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.pilot = settings
      .filter((s) => visible.some((k) => s === k))
      .join(" ");
    return () => {
      delete root.dataset.pilot;
    };
  }, [settings]);
  if (!showControls) return null;
  return (
    <details className="pilot-access">
      <summary>Acessibilidade</summary>
      <div>
        {visible.map((k) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={settings.includes(k)}
              onChange={(e) => {
                const next = e.target.checked
                  ? [...settings, k]
                  : settings.filter((v) => v !== k);
                update(next);
                try {
                  localStorage.setItem(key, JSON.stringify(next));
                } catch {}
              }}
            />
            {supportLabels[k]}
          </label>
        ))}
        <button
          onClick={() => {
            update(supports);
            try {
              localStorage.removeItem(key);
            } catch {}
          }}
        >
          Restaurar
        </button>
      </div>
      <p>Você pode ouvir as questões, repetir a leitura e fazer pausas.</p>
    </details>
  );
}
export function Listen({
  text,
  onRead,
}: {
  text: string;
  onRead?: () => void;
}) {
  const player = useRef<HTMLAudioElement | null>(null);
  const [message, tell] = useState("");
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    return () => {
      window.speechSynthesis?.cancel();
      player.current?.pause();
      player.current = null;
    };
  }, [text]);
  async function fallback() {
    player.current?.pause();
    const audio = new Audio();
    player.current = audio;
    try {
      const bytes = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(narration(text)),
      );
      if (player.current !== audio) return;
      const id = Array.from(new Uint8Array(bytes), (v) =>
        v.toString(16).padStart(2, "0"),
      ).join("");
      audio.src = "/api/pilot/voice?clip=" + id;
      await audio.play();
      onRead?.();
    } catch {
      if (player.current === audio)
        tell("Leitura indisponível. Peça ajuda para ler.");
    }
  }
  function speak() {
    const synth = window.speechSynthesis;
    const voice = synth
      ?.getVoices()
      .find((v) => v.localService && /^pt[-_]BR$/i.test(v.lang));
    tell("");
    if (!voice) return void fallback();
    player.current?.pause();
    synth.cancel();
    const audio = new SpeechSynthesisUtterance(narration(text));
    audio.lang = "pt-BR";
    audio.rate = 0.85;
    audio.voice = voice;
    audio.onerror = (e) => {
      if (!["canceled", "interrupted"].includes(e.error)) void fallback();
    };
    audio.onstart = () => onRead?.();
    tell("");
    synth.speak(audio);
  }
  return (
    <span className="pilot-listen">
      <button type="button" onClick={speak}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14" />
        </svg>
        Ouvir
      </button>
      {message && <small role="status">{message}</small>}
    </span>
  );
}
