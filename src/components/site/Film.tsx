"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * The five inventions as one silent loop. It loads when it is close, plays
 * only while it is on screen, and stays a still picture for anyone who has
 * asked for less motion.
 */
export function Film() {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  /* Once the visitor has pressed the button, scrolling no longer decides. */
  const held = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) el.pause();
        else if (!held.current) el.play().catch(() => {});
      },
      { rootMargin: "80px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  const toggle = () => {
    const el = ref.current!;
    held.current = !el.paused;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <figure>
      <div className="relative overflow-hidden rounded-[1.75rem] border border-rule-2 bg-pit">
        <video
          ref={ref}
          className="block aspect-video w-full object-cover"
          poster="/patents/film.jpg"
          width={1280}
          height={720}
          muted
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          aria-label="Five images, one for each patent application. Each breaks into particles and reassembles as the next."
        >
          <source src="/patents/film.mp4" type="video/mp4" />
        </video>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause film" : "Play film"}
          className="pill absolute bottom-4 right-4 !min-h-11 !w-11 !bg-void/60 !p-0 md:bottom-6 md:right-6"
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      </div>
      <figcaption className="t-note mt-4">
        One picture per invention, each forgotten to make the next. Generated
        on my own machine with Z-Image Turbo; the transitions are code.
      </figcaption>
    </figure>
  );
}
