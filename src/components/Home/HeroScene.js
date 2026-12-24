import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import { useReducedMotion } from "../../hooks/scroll";
import { usePauseOffscreen } from "../../hooks/offscreen";

const INK = "#2e2640";

const Hills = styled.svg`
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 62%;
  pointer-events: none;
`;

const Scene = styled.svg`
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;

  /* Cursor and scroll move each layer by its own depth. */
  .layer {
    transform: translate(
      calc(var(--mx, 0) * var(--d) * 1px),
      calc((var(--my, 0) * var(--d) - var(--s, 0) * var(--d) * 5) * 1px)
    );
  }
  .bob { animation: bob 5s ease-in-out infinite alternate; }
  .slow { animation-duration: 7s; animation-delay: -3s; }
  .turn {
    transform-box: fill-box;
    transform-origin: center;
    transform: rotate(calc(var(--s, 0) * 240deg + var(--mx, 0) * 25deg));
  }
  .fly { animation: fly 9s ease-in-out infinite alternate; }
  .prop {
    transform-box: fill-box;
    transform-origin: center;
    animation: prop 0.28s linear infinite alternate;
  }
  .type {
    transform-box: fill-box;
    transform-origin: left;
    animation: type 6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
  }
  .screen { transition: opacity 0.5s; }
  .hidden { opacity: 0; }
  .jump { animation: jump 1.4s cubic-bezier(0.3, 0, 0.7, 1) infinite; }
  .run { animation: run 1.4s linear infinite; }
  @keyframes jump { 0%, 22%, 78%, 100% { transform: translateY(0); } 50% { transform: translateY(-52px); } }
  @keyframes run { from { transform: translateX(170px); } to { transform: translateX(-60px); } }
  .wave, .led { animation: ping 2.4s ease-in-out infinite; }
  .wire { animation: flow 1.2s linear infinite; }

  @keyframes bob { from { transform: translateY(-7px); } to { transform: translateY(7px); } }
  @keyframes fly {
    0% { transform: translate(-26px, 10px) rotate(-5deg); }
    50% { transform: translate(8px, -12px) rotate(3deg); }
    100% { transform: translate(34px, 6px) rotate(6deg); }
  }
  @keyframes prop { from { transform: scaleX(1); } to { transform: scaleX(0.25); } }
  @keyframes type { 0% { transform: scaleX(0); } 22%, 88% { transform: scaleX(1); } 100% { transform: scaleX(0); } }
  @keyframes ping { 0%, 100% { opacity: 0.3; } 40% { opacity: 1; } }
  @keyframes flow { to { stroke-dashoffset: -22; } }

  @media (prefers-reduced-motion: reduce) {
    .bob, .fly, .prop, .type, .wave, .led, .wire, .jump, .run { animation: none !important; }
  }
`;

export const HeroHills = () => (
  <Hills viewBox="0 0 1440 480" preserveAspectRatio="xMidYMax slice" aria-hidden>
    <circle cx="1180" cy="480" r="330" fill="#d3f2ee" />
    <circle cx="1180" cy="480" r="150" fill="#bdeae4" />
    <circle cx="230" cy="480" r="290" fill="#ffe1de" />
    <circle cx="230" cy="480" r="125" fill="#ffcfcb" />
    <circle cx="690" cy="480" r="220" fill="#ffefb5" />
    <circle cx="690" cy="480" r="95" fill="#ffe487" />
  </Hills>
);

const Layer = ({ depth, children }) => (
  <g className="layer" style={{ "--d": depth }}>{children}</g>
);

/* Wires run between `.pin` anchors inside the moving pieces, so they stay joined. */
const WIRES = [
  { from: "app-out", to: "board", bend: (a, b) => [a.x + 15, a.y + 90, b.x - 110, b.y + 10] },
  { from: "app-side", to: "drone", bend: (a, b) => [a.x + 45, a.y - 8, b.x - 45, b.y + 12] },
];
const DOT_MS = 2600;

const Pin = ({ name, x, y }) => (
  <circle data-pin={name} cx={x} cy={y} r="1" fill="none" />
);

/** An app, a device and a drone, wired together. */
function HeroScene({ game = false }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  usePauseOffscreen(ref);

  useEffect(() => {
    const el = ref.current;
    if (reduced) return undefined;
    const now = { x: 0, y: 0, s: 0 };
    const goal = { x: 0, y: 0, s: 0 };
    let frame = 0;
    const run = () => {
      let moving = false;
      ["x", "y", "s"].forEach((k) => {
        now[k] += (goal[k] - now[k]) * 0.1;
        if (Math.abs(goal[k] - now[k]) > 0.002) moving = true;
      });
      el.style.setProperty("--mx", now.x.toFixed(3));
      el.style.setProperty("--my", now.y.toFixed(3));
      el.style.setProperty("--s", now.s.toFixed(3));
      frame = moving ? requestAnimationFrame(run) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    const onMove = (e) => {
      if (e.pointerType === "touch" || window.scrollY > window.innerHeight) return;
      goal.x = (e.clientX / window.innerWidth - 0.5) * 2;
      goal.y = (e.clientY / window.innerHeight - 0.5) * 2;
      wake();
    };
    const onScroll = () => {
      const s = Math.min(1, window.scrollY / window.innerHeight);
      if (s === goal.s) return;
      goal.s = s;
      wake();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduced]);

  useEffect(() => {
    const svg = ref.current;
    const pins = {};
    svg.querySelectorAll("[data-pin]").forEach((el) => {
      pins[el.dataset.pin] = el;
    });
    const wires = WIRES.map((wire) => {
      const group = svg.querySelector(`[data-wire="${wire.to}"]`);
      return { ...wire, path: group.querySelector("path"), dot: group.querySelector("circle") };
    });
    let frame = 0;
    const draw = (time) => {
      const toScene = svg.getScreenCTM().inverse();
      const at = (name) => {
        const r = pins[name].getBoundingClientRect();
        return new DOMPoint(r.left + r.width / 2, r.top + r.height / 2).matrixTransform(toScene);
      };
      const ends = wires.map((w) => [at(w.from), at(w.to)]);
      wires.forEach((w, i) => {
        const [a, b] = ends[i];
        const c = w.bend(a, b).map((v) => v.toFixed(1));
        w.path.setAttribute(
          "d",
          `M${a.x.toFixed(1)} ${a.y.toFixed(1)}C${c[0]} ${c[1]} ${c[2]} ${c[3]} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
        );
        if (w.dot) {
          const p = w.path.getPointAtLength(((time % DOT_MS) / DOT_MS) * w.path.getTotalLength());
          w.dot.setAttribute("cx", p.x);
          w.dot.setAttribute("cy", p.y);
        }
      });
    };
    if (reduced) {
      draw(0);
      return undefined;
    }
    const loop = (time) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };
    /* Only run while the hero is on screen. */
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    seen.observe(svg);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [reduced]);

  return (
    <Scene ref={ref} viewBox="0 0 640 480" preserveAspectRatio="xMidYMid meet" aria-hidden>
      <Layer depth={6}>
        <g className="turn">
          <path fill="#ffd23f" fillRule="evenodd" d="M480 100a78 78 0 1 0 156 0a78 78 0 1 0-156 0ZM536 100a22 22 0 1 1 44 0a22 22 0 1 1-44 0Z" />
          <path fill="#f5ae00" d="M558 22A78 78 0 0 1 636 100H580A22 22 0 0 0 558 78Z" />
        </g>
      </Layer>

      <Layer depth={10}>
        <g className="turn">
          <rect x="4" y="48" width="84" height="26" rx="4" fill="#ff6b6b" transform="rotate(45 46 61)" />
          <rect x="4" y="48" width="84" height="26" rx="4" fill="#ff9f1c" transform="rotate(-45 46 61)" />
          <rect x="33" y="48" width="26" height="26" fill="#de6f00" transform="rotate(45 46 61)" />
        </g>
      </Layer>

      <Layer depth={0}>
        {WIRES.map((wire) => (
          <g key={wire.to} data-wire={wire.to}>
            <path className="wire" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 9" />
            {!reduced && <circle r="8" fill="#d9468f" />}
          </g>
        ))}
      </Layer>

      <Layer depth={14}>
        <g className="bob">
          <g transform="rotate(-4 180 190)">
            <rect x="44" y="88" width="276" height="200" rx="20" fill={INK} />
            <Pin name="app-out" x={250} y={280} />
            <Pin name="app-side" x={312} y={160} />
            <circle cx="68" cy="110" r="6" fill="#ff6b6b" />
            <circle cx="88" cy="110" r="6" fill="#ffd23f" />
            <circle cx="108" cy="110" r="6" fill="#4ecdc4" />
            <g className={game ? "screen hidden" : "screen"}>
            <path d="M86 146 68 162l18 16M116 146l18 16-18 16" fill="none" stroke="#ffd23f" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <rect className="type" x="154" y="148" width="138" height="12" rx="6" fill="#4ecdc4" />
            <rect className="type" style={{ animationDelay: "0.3s" }} x="154" y="170" width="92" height="12" rx="6" fill="#9b8fd9" />
            <rect className="type" style={{ animationDelay: "0.6s" }} x="68" y="202" width="180" height="12" rx="6" fill="#ff6b6b" />
            <rect className="type" style={{ animationDelay: "0.9s" }} x="68" y="224" width="126" height="12" rx="6" fill="#ff9f1c" />
            <rect className="type" style={{ animationDelay: "1.2s" }} x="68" y="246" width="206" height="12" rx="6" fill="#4ecdc4" />
            </g>
            <g className={game ? "screen" : "screen hidden"} clipPath="url(#game-screen)">
              <clipPath id="game-screen"><rect x="58" y="126" width="248" height="150" rx="10" /></clipPath>
              <rect x="58" y="126" width="248" height="150" fill="#5dade2" />
              <circle cx="270" cy="156" r="16" fill="#ffd23f" />
              <rect x="58" y="248" width="248" height="28" fill="#3cb878" />
              <g className="jump">
                <circle cx="112" cy="204" r="10" fill="#7466c0" />
                <rect x="102" y="217" width="20" height="31" rx="3" fill="#fff" />
              </g>
              <g className="run">
                <rect x="140" y="226" width="22" height="22" rx="4" fill="#ff6b6b" />
              </g>
              <g className="run" style={{ animationDuration: "2.8s" }}>
                <circle cx="190" cy="160" r="9" fill="#ffd23f" />
              </g>
            </g>
          </g>
        </g>
      </Layer>

      <Layer depth={24}>
        <g className="bob slow">
          <g transform="rotate(5 510 380)">
            <rect x="420" y="320" width="184" height="124" rx="16" fill="#0f766e" />
            <Pin name="board" x={430} y={380} />
            <circle cx="436" cy="336" r="5" fill="#fffefb" />
            <circle cx="588" cy="428" r="5" fill="#fffefb" />
            {[0, 1, 2].map((i) => (
              <g key={i} fill="#ffd23f">
                <rect x="446" y={360 + i * 20} width="76" height="8" rx="3" />
                <rect x={460 + i * 20} y="344" width="8" height="72" rx="3" />
              </g>
            ))}
            <rect x="454" y="352" width="60" height="56" rx="8" fill={INK} />
            <circle className="led" cx="560" cy="402" r="8" fill="#ff6b6b" />
            <rect x="540" y="364" width="42" height="18" rx="5" fill="#4ecdc4" />
            <circle cx="580" cy="320" r="11" fill="#ff9f1c" />
            {[26, 46].map((r, i) => (
              <path
                key={r}
                className="wave"
                style={{ animationDelay: `${i * 0.3}s` }}
                d={`M580 ${320 - r}a${r} ${r} 0 0 1 ${r} ${r}`}
                fill="none"
                stroke="#ff9f1c"
                strokeWidth="11"
              />
            ))}
          </g>
        </g>
      </Layer>

      <Layer depth={38}>
        <g className="fly">
          <path d="M376 74h108" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <path d="M378 74V56M482 74V56" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <rect className="prop" x="342" y="46" width="72" height="9" rx="4.5" fill="#9b8fd9" />
          <rect className="prop" x="446" y="46" width="72" height="9" rx="4.5" fill="#9b8fd9" />
          <rect x="398" y="58" width="64" height="36" rx="14" fill="#d9468f" />
          <Pin name="drone" x={406} y={80} />
          <circle cx="430" cy="98" r="13" fill={INK} />
          <circle cx="434" cy="96" r="4.5" fill="#4ecdc4" />
        </g>
      </Layer>

      <Layer depth={30}>
        <g className="bob">
          <polygon points="150,338 194,363 150,388 106,363" fill="#7fe3db" />
          <polygon points="106,363 150,388 150,438 106,413" fill="#4ecdc4" />
          <polygon points="194,363 150,388 150,438 194,413" fill="#2bb5ab" />
        </g>
      </Layer>
    </Scene>
  );
}

export default HeroScene;
