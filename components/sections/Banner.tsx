"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BannerLayout, BannerSlide } from "@/lib/content/types";
import { ArtImage } from "./ArtImage";
import { Rich, plain } from "./rich";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The banner: one or more slides, each with its own photo (and optional
 * phone photo), text and button, all edited in Shopify. Works the same
 * whatever photo is uploaded, because the text never depends on it.
 *
 * Autoplay pauses on hover, on keyboard focus, when scrolled out of view,
 * for reduced motion, and with the pause button.
 *
 * On phones the slider shows only the photo (use a 4:5 phone image with any
 * text designed into it): tapping it opens the slide's link, and dots sit
 * below. Swiping or tapping a dot stops autoplay, as there is no pause
 * button there.
 */
export function Banner({ slides, layout, interval }: { slides: BannerSlide[]; layout: BannerLayout; interval: number }) {
  const n = slides.length;
  const root = useRef<HTMLElement>(null);
  const current = useRef(0);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const go = useCallback(
    (i: number) => {
      const next = (i + n) % n;
      const cur = current.current;
      if (cur === next) return;
      current.current = next;
      setPrev(cur);
      setActive(next);
    },
    [n],
  );

  const running = n > 1 && !paused && !held && visible;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(active + 1), interval * 1000);
    return () => window.clearTimeout(t);
  }, [running, active, interval, go]);

  const holdProps = {
    onMouseEnter: () => setHeld(true),
    onMouseLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: (e: React.FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false);
    },
  };

  const pauseButton = (className: string) => (
    <button
      type="button"
      className={className}
      onClick={() => setPaused((p) => !p)}
      aria-label={paused ? "Play slideshow" : "Pause slideshow"}
    >
      {paused ? <PlayIcon /> : <PauseIcon />}
    </button>
  );

  const stage = (
    <div
      className="bn-stage"
      onPointerDown={(e) => {
        startX.current = e.clientX;
        swiped.current = false;
      }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) {
          swiped.current = true;
          setPaused(true);
          go(active + (dx < 0 ? 1 : -1));
        }
      }}
      onClickCapture={(e) => {
        // a swipe changes the slide; it should not also open the slide's link
        if (swiped.current) {
          e.preventDefault();
          swiped.current = false;
        }
      }}
    >
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`bn-slide${i === active ? " is-active" : ""}${i === prev ? " is-prev" : ""}`}
          inert={i !== active}
          role={n > 1 ? "group" : undefined}
          aria-roledescription={n > 1 ? "slide" : undefined}
          aria-label={n > 1 ? `${i + 1} of ${n}` : undefined}
        >
          <div className="bn-media">
            {s.image && (
              <ArtImage
                image={s.image}
                mobile={s.mobileImage}
                focus={s.focus}
                sizes="100vw"
                priority={i === 0}
                alt={s.image.altText || plain(s.headline)}
              />
            )}
          </div>
          {layout === "slider" && (s.headline || s.link) && (
            <div className="bn-overlay">
              <div className="bn-overlay-in">
                {s.eyebrow && <p className="bn-eyebrow">{s.eyebrow}</p>}
                {s.headline && (
                  <h2 className="bn-title">
                    <Rich text={s.headline} />
                  </h2>
                )}
                {s.link && (
                  <Link href={s.link.href} className="btn btn-light">
                    {s.link.label}
                  </Link>
                )}
              </div>
            </div>
          )}
          {/* the whole photo opens the slide's link; keyboard and screen reader
              users get the same link once, through the button above */}
          {layout === "slider" && s.link && (
            <Link
              href={s.link.href}
              className="bn-cover-link"
              aria-label={s.link.label}
              {...(s.headline ? { tabIndex: -1, "aria-hidden": true } : {})}
            />
          )}
        </div>
      ))}
    </div>
  );

  // All slides' text share one cell, so the block keeps the height of the
  // longest and nothing below it jumps when the slide changes.
  const texts = (
    <div className="bn-texts">
      {slides.map((s, i) => (
        <div key={s.id} className={`bn-text${i === active ? " is-on" : ""}`} inert={i !== active}>
          <div className="bn-text-main">
            {s.eyebrow && (
              <p className="tag">
                Fig. {pad(i + 1)} — {s.eyebrow}
              </p>
            )}
            <h2 className="bn-title">
              <Rich text={s.headline} />
            </h2>
          </div>
          {(s.text || s.link) && (
            <div className="bn-text-side">
              {s.text && <p className="bn-lead">{s.text}</p>}
              {s.link && (
                <Link href={s.link.href} className="btn">
                  {s.link.label}
                </Link>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const controls =
    n > 1 ? (
      <div className="bn-controls">
        <span className="bn-count" aria-live="polite" aria-atomic="true">
          <span className="sr-only">Slide </span>
          <span className="bn-count-now">{pad(active + 1)}</span>
          <span aria-hidden="true"> / </span>
          <span className="sr-only"> of </span>
          {pad(n)}
        </span>
        <span className="bn-progress" aria-hidden="true">
          <span
            key={`${active}-${running}`}
            className={running ? "is-running" : ""}
            style={{ animationDuration: `${interval}s` }}
          />
        </span>
        <span className="bn-buttons">
          <button type="button" className="bn-btn" onClick={() => go(active - 1)} aria-label="Previous slide">
            <Arrow dir="left" />
          </button>
          <button type="button" className="bn-btn" onClick={() => go(active + 1)} aria-label="Next slide">
            <Arrow dir="right" />
          </button>
          {pauseButton("bn-btn")}
        </span>
      </div>
    ) : null;

  if (layout === "full") {
    return (
      <section ref={root} className="bn bn-full" aria-label="Featured" {...holdProps}>
        {stage}
        <div className="wrap bn-full-inner">
          <div className="bn-tag">
            <span className="bn-hole" aria-hidden="true" />
            {texts}
            {controls}
          </div>
        </div>
      </section>
    );
  }

  // slider: the photo inside the logo's clear-space frame, controls on the photo
  return (
    <section
      ref={root}
      className="bn bn-slider"
      aria-roledescription={n > 1 ? "carousel" : undefined}
      aria-label="Featured"
      {...holdProps}
    >
      <div className="bn-frame">
        <Frame />
        <div className="bn-box">
          {stage}
          {controls && <div className="bn-hud">{controls}</div>}
        </div>
      </div>
      {n > 1 && (
        <div className="bn-dots">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="bn-dot"
              onClick={() => {
                go(i);
                setPaused(true);
              }}
              aria-label={`Show slide ${i + 1} of ${n}`}
              aria-current={i === active ? "true" : undefined}
            >
              <span />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

/** The logo's clear-space frame: dashed edges with a faint pyramid at each corner. */
export function Frame() {
  return (
    <span className="frame" aria-hidden="true">
      <span className="edge edge-t" />
      <span className="edge edge-b" />
      <span className="edge edge-l" />
      <span className="edge edge-r" />
      <Corners />
    </span>
  );
}

export function Corners() {
  return (
    <>
      {["tl", "tr", "bl", "br"].map((p) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={p} src="/brand/misahna-emblem-black.svg" alt="" className={`corner corner-${p}`} loading="lazy" />
      ))}
    </>
  );
}

export function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="22" height="12" viewBox="0 0 22 12" fill="none" aria-hidden="true">
      {dir === "right" ? (
        <path d="M0 6h20M15 1l5 5-5 5" stroke="currentColor" strokeWidth="1.2" />
      ) : (
        <path d="M22 6H2M7 1L2 6l5 5" stroke="currentColor" strokeWidth="1.2" />
      )}
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3 1v10M9 1v10" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.5 1l8 5-8 5z" fill="currentColor" />
    </svg>
  );
}
