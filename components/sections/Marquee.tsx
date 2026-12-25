"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "./Banner";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * A moving line of short messages. It speeds up, and turns round, with the
 * scroll. Stops on hover or focus, and has a pause button (moving content
 * must be stoppable). Still for reduced motion.
 */
export function Marquee({ items, style }: { items: string[]; style: "line" | "bar" }) {
  const track = useRef<HTMLDivElement>(null);
  const loop = useRef<gsap.core.Tween | null>(null);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const el = track.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      setMoving(true);
      const tween = gsap.to(el, { xPercent: -50, repeat: -1, ease: "none", duration: Math.max(24, items.length * 7) });
      loop.current = tween;
      let settle: gsap.core.Tween | null = null;
      const st = ScrollTrigger.create({
        onUpdate: (self) => {
          if (tween.paused()) return;
          const boost = Math.min(4, 1 + Math.abs(self.getVelocity()) / 400);
          settle?.kill();
          tween.timeScale(self.direction * boost);
          settle = gsap.to(tween, { timeScale: self.direction, duration: 0.9, ease: "power2.out" });
        },
      });
      return () => {
        setMoving(false);
        st.kill();
        tween.kill();
        loop.current = null;
      };
    });
    return () => mm.revert();
  }, [items.length]);

  useEffect(() => {
    loop.current?.paused(paused || held);
  }, [paused, held]);

  const row = (
    <>
      {items.map((t, i) => (
        <span key={i} className="mq-item">
          {t}
          <span className="mq-sep" aria-hidden="true" />
        </span>
      ))}
    </>
  );

  return (
    <section
      className={`mq mq-${style}`}
      aria-label="Highlights"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
    >
      <ul className="sr-only">
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
      <div className="mq-viewport" aria-hidden="true">
        <div ref={track} className="mq-track">
          <div className="mq-half">
            {row}
            {row}
          </div>
          <div className="mq-half">
            {row}
            {row}
          </div>
        </div>
      </div>
      {moving && (
        <button
          type="button"
          className="mq-pause"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play the moving text" : "Pause the moving text"}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      )}
    </section>
  );
}
