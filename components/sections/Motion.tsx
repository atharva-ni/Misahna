"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll motion for any section, switched on with data attributes, so new
 * sections get it for free:
 *   data-reveal    fades and rises in
 *   data-draw      a hairline that draws across
 *   data-clip      a photo that opens once, like a curtain
 *   data-parallax  a photo that drifts slower than the page (value = strength)
 *   data-words     words that darken one by one as you scroll
 * Nothing moves for people who ask for reduced motion.
 */
export function Motion({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(s, el);

      const reveal = q("[data-reveal]");
      gsap.set(reveal, { autoAlpha: 0, y: 24 });
      ScrollTrigger.batch(reveal, {
        start: "top 90%",
        once: true,
        onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.05 }),
      });

      q("[data-draw]").forEach((line) =>
        gsap.fromTo(
          line,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.3, ease: "power3.inOut", scrollTrigger: { trigger: line, start: "top 92%", once: true } },
        ),
      );

      // Opens once as it comes into view, then stays full size.
      q("[data-clip]").forEach((box) =>
        gsap.fromTo(
          box,
          { clipPath: "inset(6% 6% 6% 6%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "power3.inOut",
            scrollTrigger: { trigger: box, start: "top 88%", once: true },
          },
        ),
      );

      q("[data-parallax]").forEach((media) => {
        const amount = Number(media.dataset.parallax) || 10;
        gsap.fromTo(
          media,
          { yPercent: -amount / 2, scale: 1 + amount / 100 },
          {
            yPercent: amount / 2,
            ease: "none",
            scrollTrigger: { trigger: media.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      q("[data-words]").forEach((block) => {
        const words = block.querySelectorAll(".w");
        gsap.fromTo(
          words,
          { opacity: 0.2 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: { trigger: block, start: "top 85%", end: "bottom 70%", scrub: 0.5 },
          },
        );
      });
    }, el);
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
