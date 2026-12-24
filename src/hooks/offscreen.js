import { useEffect } from "react";

/** Marks the element data-off while it is out of view, which pauses its looping
    animations (see theme/GlobalStyle.js), so unseen pictures cost nothing. */
export function usePauseOffscreen(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const seen = new IntersectionObserver(([entry]) => {
      el.toggleAttribute("data-off", !entry.isIntersecting);
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [ref]);
}
