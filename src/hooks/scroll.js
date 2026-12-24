import { useEffect, useRef, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

const clamp = (v) => Math.min(1, Math.max(0, v));

/* pinned: 0 when the section reaches the top, 1 when its end reaches the bottom.
   enter:  0 when the top edge appears, 1 when it is `end` of the way up the screen. */
const measure = {
  pinned: (r, vh) => clamp(-r.top / Math.max(1, r.height - vh)),
  enter: (r, vh, end) => clamp((vh - r.top) / (vh * end)),
};

/** Calls onProgress(0..1) as the element scrolls, and writes it to the --p CSS variable. */
export function useScrollProgress({ mode = "enter", end = 0.8, onProgress } = {}) {
  const ref = useRef(null);
  const callback = useRef(onProgress);
  callback.current = onProgress;
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (reduced) {
      el.style.setProperty("--p", 1);
      callback.current?.(1);
      return undefined;
    }
    let frame = 0;
    let last = -1;
    const run = () => {
      frame = 0;
      const p = measure[mode](el.getBoundingClientRect(), window.innerHeight, end);
      if (p === last) return;
      last = p;
      el.style.setProperty("--p", p.toFixed(4));
      callback.current?.(p);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    run();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [mode, end, reduced]);

  return ref;
}
