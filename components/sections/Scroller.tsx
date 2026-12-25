"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow } from "./Banner";

/**
 * A sideways row with previous and next buttons, so it works with a mouse
 * and the keyboard, not only by swiping. The buttons sit in the section head.
 */
export function Scroller({
  head,
  label,
  className,
  children,
}: {
  head?: React.ReactNode;
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = list.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = list.current!;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const by = (dir: 1 | -1) => {
    const el = list.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  const fits = atStart && atEnd;
  return (
    <>
      <div className="wrap scroller-head">
        {head}
        {!fits && (
          <div className="scroller-btns">
            <button type="button" className="bn-btn" onClick={() => by(-1)} disabled={atStart} aria-label={`Scroll ${label} back`}>
              <Arrow dir="left" />
            </button>
            <button type="button" className="bn-btn" onClick={() => by(1)} disabled={atEnd} aria-label={`Scroll ${label} forward`}>
              <Arrow dir="right" />
            </button>
          </div>
        )}
      </div>
      <ul ref={list} className={className} onScroll={update} aria-label={label} tabIndex={fits ? undefined : 0}>
        {children}
      </ul>
    </>
  );
}
