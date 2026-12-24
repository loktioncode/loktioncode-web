import React from "react";
import styled from "styled-components";
import BlockPit, { PIT_MEDIA, PIT_ROOM } from "./BlockPit";
import { BLOCK_PLAN } from "../../constants/blockPlan";
import { useScrollProgress } from "../../hooks/scroll";
import { usePauseOffscreen } from "../../hooks/offscreen";

const Wrapper = styled.section`
  padding: clamp(48px, 7vh, 80px) 20px 16px;
  @media (min-width: 992px) {
    padding-left: 40px;
    padding-right: 40px;
  }
  h2 {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(2.2rem, 5.4vw, 5rem);
    line-height: 1;
    letter-spacing: -0.02em;
    max-width: 14em;
    padding-bottom: clamp(28px, 5vh, 56px);
    text-wrap: balance;
  }
`;

const Panel = styled.article`
  --p: 0;
  background: ${(p) => p.$bg};
  color: #fff;
  border-radius: 32px;
  padding: 28px 24px;
  margin-bottom: 24px;
  display: grid;
  gap: 28px;
  overflow: hidden;
  /* Blocks land at the bottom of the card. */
  position: relative;
  z-index: 0;
  ${PIT_MEDIA} { padding-bottom: calc(${PIT_ROOM} + 12px); }
  @media (min-width: 992px) {
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 48px;
    padding: 40px 56px calc(${PIT_ROOM} + 8px);
    min-height: min(72vh, 640px);
  }
  /* Panels stack like cards, only where a whole panel fits on screen. */
  @media (min-width: 992px) and (min-height: 720px) {
    position: sticky;
    top: ${(p) => 96 + p.$index * 28}px;
  }
  h3 {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(2rem, 4vw, 3.6rem);
    line-height: 1;
    letter-spacing: -0.015em;
  }
  p {
    font-family: ${(p) => p.theme.fam.medium};
    font-size: clamp(1.05rem, 1.4vw, 1.25rem);
    margin: 16px 0 22px;
    max-width: 30em;
  }
  li {
    font-family: ${(p) => p.theme.fam.semibold};
    font-size: clamp(1.05rem, 1.4vw, 1.25rem);
    line-height: 1.3;
    padding: 11px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.32);
  }
  svg {
    width: 100%;
    height: auto;
    max-height: 480px;
    @media (min-width: 992px) { max-height: 430px; }
    overflow: visible;
  }
  .piece {
    transform-box: fill-box;
    transform-origin: center;
    transform: translate(
        calc((1 - var(--p)) * var(--x) * 1px),
        calc((1 - var(--p)) * var(--y) * 1px)
      )
      rotate(calc((1 - var(--p)) * var(--r) * 1deg));
  }
  .wave {
    animation: ping 2.4s ease-in-out infinite;
  }
  /* Wires switch on once the parts have landed. */
  .links { opacity: calc((var(--p) - 0.85) * 7); }
  .links path { animation: stream 1.3s linear infinite; }
  .bar, .level {
    transform-box: fill-box;
    transform-origin: bottom;
    animation: reading 3s ease-in-out infinite alternate;
  }
  .needle {
    transform-origin: 413px 246px;
    animation: needle 3.4s ease-in-out infinite alternate;
  }
  @keyframes stream { to { stroke-dashoffset: -26; } }
  @keyframes reading { 0% { transform: scaleY(0.35); } 45% { transform: scaleY(0.9); } 70% { transform: scaleY(0.6); } 100% { transform: scaleY(1); } }
  @keyframes needle { from { transform: rotate(-55deg); } 60% { transform: rotate(20deg); } to { transform: rotate(48deg); } }
  @keyframes ping {
    0%, 100% { opacity: 0.35; }
    40% { opacity: 1; }
  }
  @media (prefers-reduced-motion: reduce) {
    .wave, .bar, .level, .needle, .links path { animation: none !important; opacity: 1; }
  }
`;

const Piece = ({ x, y, r, children }) => (
  <g className="piece" style={{ "--x": x, "--y": y, "--r": r }}>{children}</g>
);

/* An app screen that assembles itself from loose blocks. */
const SoftwareArt = () => (
  <svg viewBox="0 0 480 380" aria-hidden>
    <rect x="10" y="10" width="460" height="360" rx="24" fill="#fff5eb" />
    <circle cx="42" cy="40" r="8" fill="#ff6b6b" />
    <circle cx="68" cy="40" r="8" fill="#ffd23f" />
    <circle cx="94" cy="40" r="8" fill="#4ecdc4" />
    <Piece x={-160} y={90} r={-50}><rect x="34" y="70" width="110" height="274" rx="10" fill="#2e2640" /></Piece>
    <Piece x={130} y={-120} r={35}><rect x="160" y="70" width="284" height="80" rx="10" fill="#ff9f1c" /></Piece>
    <Piece x={-60} y={150} r={70}><path d="M230 166a70 70 0 1 1-70 70h42a28 28 0 1 0 28-28Z" fill="#d9468f" /></Piece>
    <Piece x={-60} y={150} r={-90}><path d="M160 236a70 70 0 0 1 70-70v42a28 28 0 0 0-28 28Z" fill="#9b8fd9" /></Piece>
    <Piece x={170} y={60} r={-40}><rect x="322" y="236" width="32" height="70" rx="6" fill="#4ecdc4" /></Piece>
    <Piece x={150} y={130} r={60}><rect x="366" y="200" width="32" height="106" rx="6" fill="#ff6b6b" /></Piece>
    <Piece x={190} y={-30} r={-70}><rect x="410" y="168" width="32" height="138" rx="6" fill="#ffd23f" /></Piece>
    <Piece x={60} y={140} r={20}><rect x="160" y="322" width="284" height="22" rx="8" fill="#4ecdc4" /></Piece>
  </svg>
);

/* A whole IoT setup: sensors, board, battery, gateway and live dashboard. */
const LINKS = [
  "M112 76C140 76 124 186 156 186",
  "M112 210H156",
  "M112 344C140 344 124 262 156 262",
  "M240 346V290",
  "M324 186C356 186 338 112 366 112",
  "M324 246H352",
];

const DeviceArt = () => (
  <svg viewBox="0 0 480 420" aria-hidden>
    <g className="links">
      {LINKS.map((d) => (
        <path key={d} d={d} fill="none" stroke="#ffd23f" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 11" />
      ))}
    </g>

    {/* temperature sensor */}
    <Piece x={-90} y={-70} r={-40}>
      <rect x="10" y="26" width="104" height="100" rx="18" fill="#fff5eb" />
      <rect x="36" y="42" width="20" height="54" rx="10" fill="#2e2640" />
      <circle cx="46" cy="98" r="17" fill="#2e2640" />
      <circle cx="46" cy="98" r="10" fill="#ff6b6b" />
      <rect className="level" x="42" y="54" width="8" height="42" rx="4" fill="#ff6b6b" />
      <rect x="72" y="46" width="26" height="9" rx="4" fill="#ff9f1c" />
      <rect x="72" y="64" width="18" height="9" rx="4" fill="#ffd23f" />
      <rect x="72" y="82" width="26" height="9" rx="4" fill="#4ecdc4" />
    </Piece>

    {/* camera */}
    <Piece x={-130} y={10} r={50}>
      <rect x="10" y="160" width="104" height="100" rx="18" fill="#ffd23f" />
      <circle cx="62" cy="210" r="35" fill="#2e2640" />
      <circle cx="62" cy="210" r="20" fill="#4a8fd4" />
      <circle cx="71" cy="201" r="7" fill="#fff" />
      <circle className="wave" cx="99" cy="175" r="6" fill="#ff6b6b" />
    </Piece>

    {/* water sensor */}
    <Piece x={-90} y={100} r={-60}>
      <rect x="10" y="294" width="104" height="100" rx="18" fill="#4ecdc4" />
      <path d="M48 308c15 20 23 30 23 42a23 23 0 0 1-46 0c0-12 8-22 23-42Z" fill="#fff" />
      <path d="M48 373a23 23 0 0 0 23-23H48Z" fill="#4a8fd4" />
      <rect x="84" y="312" width="9" height="62" rx="4" fill="#2e2640" />
      <rect x="98" y="312" width="9" height="44" rx="4" fill="#2e2640" />
    </Piece>

    {/* board */}
    <Piece x={0} y={-150} r={25}>
      <rect x="150" y="146" width="180" height="150" rx="18" fill="#2e2640" />
      <path d="M166 186h28M166 210h28M166 262h20v-18h8M286 186h28M286 246h28M240 262v22" fill="none" stroke="#4ecdc4" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1, 2, 3].map((n) => (
        <g key={n} fill="#ffd23f">
          <rect x="188" y={189 + n * 17} width="104" height="8" rx="3" />
          <rect x={210 + n * 17} y="167" width="8" height="104" rx="3" />
        </g>
      ))}
      <rect x="200" y="179" width="80" height="80" rx="10" fill="#ff9f1c" />
      <path d="M280 189v60a10 10 0 0 1-10 10h-60Z" fill="#e87f00" />
      <circle cx="214" cy="193" r="5" fill="#fff5eb" />
      <rect x="296" y="158" width="22" height="16" rx="4" fill="#9b8fd9" />
      <rect x="296" y="204" width="22" height="28" rx="4" fill="#d9468f" />
      <circle className="wave" cx="304" cy="276" r="7" fill="#3cb878" />
      <circle className="wave" style={{ animationDelay: "0.5s" }} cx="284" cy="280" r="5" fill="#ff6b6b" />
      <circle cx="166" cy="162" r="6" fill="#fff5eb" />
      <circle cx="166" cy="280" r="6" fill="#fff5eb" />
    </Piece>

    {/* battery */}
    <Piece x={-20} y={110} r={30}>
      <rect x="172" y="340" width="128" height="58" rx="14" fill="#fff5eb" />
      <rect x="298" y="356" width="14" height="26" rx="5" fill="#fff5eb" />
      <rect x="182" y="350" width="24" height="38" rx="6" fill="#3cb878" />
      <rect x="211" y="350" width="24" height="38" rx="6" fill="#3cb878" />
      <rect x="240" y="350" width="24" height="38" rx="6" fill="#3cb878" />
      <rect className="wave" x="269" y="350" width="22" height="38" rx="6" fill="#ffd23f" />
    </Piece>

    {/* gateway */}
    <Piece x={110} y={-90} r={45}>
      <rect x="378" y="44" width="10" height="50" rx="5" fill="#2e2640" />
      <rect x="450" y="44" width="10" height="50" rx="5" fill="#2e2640" />
      <circle cx="383" cy="42" r="9" fill="#ffd23f" />
      <circle cx="455" cy="42" r="9" fill="#ffd23f" />
      <rect x="362" y="84" width="114" height="56" rx="16" fill="#9b8fd9" />
      <path d="M476 100v24a16 16 0 0 1-16 16H419V84h41a16 16 0 0 1 16 16Z" fill="#7466c0" />
      <circle className="wave" cx="384" cy="112" r="7" fill="#fff" />
      <circle className="wave" style={{ animationDelay: "0.3s" }} cx="406" cy="112" r="7" fill="#ffd23f" />
      <rect x="432" y="107" width="30" height="10" rx="5" fill="#fff" />
      {[8, 22].map((r, n) => (
        <path
          key={r}
          className="wave"
          style={{ animationDelay: `${n * 0.3}s` }}
          d={`M${419 - r} 50a${r} ${r} 0 0 1 ${r * 2} 0`}
          fill="none"
          stroke={n ? "#fff" : "#4ecdc4"}
          strokeWidth="8"
        />
      ))}
    </Piece>

    {/* live dashboard */}
    <Piece x={130} y={90} r={-35}>
      <rect x="398" y="352" width="34" height="34" fill="#2e2640" />
      <rect x="372" y="380" width="86" height="14" rx="7" fill="#2e2640" />
      <rect x="348" y="176" width="130" height="184" rx="18" fill="#2e2640" />
      <rect x="358" y="186" width="110" height="164" rx="10" fill="#fff5eb" />
      <path d="M371 246a42 42 0 0 1 21-36l10 18a21 21 0 0 0-11 18Z" fill="#3cb878" />
      <path d="M396 208a42 42 0 0 1 38 2l-10 18a21 21 0 0 0-18-1Z" fill="#ffd23f" />
      <path d="M438 212a42 42 0 0 1 17 34h-20a21 21 0 0 0-8-16Z" fill="#ff6b6b" />
      <path className="needle" d="M409 246 413 214 417 246Z" fill="#2e2640" />
      <circle cx="413" cy="246" r="7" fill="#2e2640" />
      <rect className="bar" x="368" y="272" width="16" height="66" rx="4" fill="#4ecdc4" />
      <rect className="bar" style={{ animationDelay: "-0.7s" }} x="390" y="272" width="16" height="66" rx="4" fill="#ff9f1c" />
      <rect className="bar" style={{ animationDelay: "-1.5s" }} x="412" y="272" width="16" height="66" rx="4" fill="#d9468f" />
      <rect className="bar" style={{ animationDelay: "-2.2s" }} x="434" y="272" width="16" height="66" rx="4" fill="#9b8fd9" />
    </Piece>
  </svg>
);

const services = [
  {
    heading: "Software engineering",
    text: "Web apps, internal tools and the cloud systems behind them, built to be used every day and maintained for years.",
    points: [
      "Web and mobile applications",
      "APIs, integrations and cloud backends",
      "Dashboards and internal tools",
      "AI features built into your product",
    ],
    bg: "#0f766e",
    Art: SoftwareArt,
    blocks: BLOCK_PLAN.software,
  },
  {
    heading: "IoT and connected devices",
    text: "The whole device, from the sensor and the board to the case it lives in and the dashboard that reads it.",
    points: [
      "Sensors, gateways and telemetry",
      "PCB design and firmware",
      "3D design: enclosures, mounts and printable parts",
      "Remote monitoring and updates",
    ],
    bg: "#c93f3f",
    Art: DeviceArt,
    blocks: BLOCK_PLAN.devices,
  },
];

function Service({ heading, text, points, bg, Art, blocks, index }) {
  const ref = useScrollProgress({ mode: "enter", end: 0.85 });
  usePauseOffscreen(ref);
  return (
    <Panel ref={ref} $bg={bg} $index={index}>
      <BlockPit {...blocks} />
      <div>
        <h3>{heading}</h3>
        <p>{text}</p>
        <ul>
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      <Art />
    </Panel>
  );
}

function Hip() {
  return (
    <Wrapper id="services">
      <h2>Software and smart devices, from one team.</h2>
      {services.map((s, i) => (
        <Service key={s.heading} index={i} {...s} />
      ))}
    </Wrapper>
  );
}

export default Hip;
