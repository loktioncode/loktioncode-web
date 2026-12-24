import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { useReducedMotion } from "../hooks/scroll";
import { setCovered } from "../hooks/pageCover";

const COLORS = ["#ff6b6b", "#ffd23f", "#4ecdc4", "#9b8fd9", "#d9468f"];
const MOVE_MS = 380;
const STAGGER_MS = 45;
const SWEEP_MS = MOVE_MS + STAGGER_MS * (COLORS.length - 1);
const HOLD_MS = 100; // time for the new page to draw and find its place

/* Sits under the fixed header, which stays put between pages. */
const Cover = styled.div`
  position: fixed;
  top: 72px;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 98;
  overflow: hidden;
  visibility: ${(p) => (p.$phase === "idle" ? "hidden" : "visible")};
  span {
    position: absolute;
    top: -28px;
    bottom: -28px;
    width: calc(${100 / COLORS.length}% + 1px);
    border-radius: 28px;
    transform: translateY(${(p) => ({ idle: "100%", cover: "0", reveal: "-100%" }[p.$phase])});
    transition: ${(p) =>
      p.$phase === "idle"
        ? "none"
        : `transform ${MOVE_MS}ms ${p.$phase === "cover" ? "cubic-bezier(0.22, 1, 0.36, 1)" : "cubic-bezier(0.64, 0, 0.78, 0)"}`};
  }
`;

const historyKey = () => window.history.state?.key || "default";

/**
 * Coloured blocks rise over the old page, the page changes behind them, then they lift away.
 * Gives its children the location to draw, which trails the address bar until the screen is covered.
 */
function PageTransition({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const type = useNavigationType();
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(location);
  const [phase, setPhase] = useState("idle");
  const changing = location.pathname !== shown.pathname;
  const view = reduced || !changing ? location : shown;

  const latest = useRef();
  latest.current = { location, type, view };
  const places = useRef({}); // how far down each visited page was scrolled
  const drawn = useRef(view.pathname);

  /* Cover the old page, then swap. */
  useEffect(() => {
    if (!changing || reduced) {
      setShown(location);
      return undefined;
    }
    if (latest.current.type !== "POP") places.current[shown.key] = window.scrollY;
    setCovered(true);
    setPhase("cover");
    const timer = setTimeout(() => setShown(latest.current.location), SWEEP_MS);
    return () => clearTimeout(timer);
  }, [changing, reduced, location, shown.key]);

  /* Back on the page that is drawn: lift the blocks. */
  useEffect(() => {
    if (changing || phase !== "cover") return undefined;
    const timer = setTimeout(() => {
      setCovered(false);
      setPhase("reveal");
    }, HOLD_MS);
    return () => clearTimeout(timer);
  }, [changing, phase]);

  useEffect(() => {
    if (phase !== "reveal") return undefined;
    const timer = setTimeout(() => setPhase("idle"), SWEEP_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => () => setCovered(false), []);

  /* A new page starts at its top, or where it was left when going back.
     Pages scroll to a #section themselves. Runs after the page's own effects. */
  useEffect(() => {
    if (drawn.current === view.pathname) return;
    drawn.current = view.pathname;
    const { type: how, view: now } = latest.current;
    const saved = how === "POP" ? places.current[now.key] : undefined;
    if (saved === undefined && now.hash) return;
    window.scrollTo({ top: saved || 0, behavior: "instant" });
  }, [view.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const { key } = latest.current.view;
      if (key === historyKey()) places.current[key] = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Links such as /#services are plain anchors: from another page, go there without a reload. */
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = e.target.closest?.('a[href^="/#"]')?.getAttribute("href");
      if (!href || latest.current.location.pathname === "/") return;
      e.preventDefault();
      navigate(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate]);

  return (
    <>
      {children(view)}
      <Cover $phase={phase} aria-hidden>
        {COLORS.map((color, i) => (
          <span
            key={color}
            style={{
              left: `${(i * 100) / COLORS.length}%`,
              background: color,
              transitionDelay: `${i * STAGGER_MS}ms`,
            }}
          />
        ))}
      </Cover>
    </>
  );
}

export default PageTransition;
