import React from "react";
import styled from "styled-components";
import { useScrollProgress } from "../../hooks/scroll";

const WINE = "#2B0B16";
const RED = "#D7263D";
const PLUM = "#6B4652";

const Cover = styled.div`
  height: 100%;
  min-height: 300px;
  display: grid;
  place-items: center;
  background: #fff6f8;
  img { width: min(68%, 380px); }
`;

export const DocteraCover = () => (
  <Cover>
    <img src="/images/doctera-logo.svg" alt="Doctera logo: a heart made of two overlapping shapes" />
  </Cover>
);

const Story = styled.section`
  background: #fff6f8;
  color: ${WINE};
  border-radius: 20px;
  padding: 32px 24px;
  @media (min-width: 992px) { padding: 56px; }

  h3 {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(1.9rem, 4vw, 3.2rem);
    line-height: 1.05;
    letter-spacing: -0.015em;
    max-width: 14em;
  }
  h4 {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(1.25rem, 2vw, 1.6rem);
    line-height: 1.15;
  }
  p {
    font-family: ${(p) => p.theme.fam.medium};
    font-size: 17px;
    line-height: 1.5;
    color: ${PLUM};
    margin-top: 8px;
    max-width: 34em;
  }
  .options {
    display: grid;
    gap: 24px;
    margin: 32px 0 56px;
    @media (min-width: 768px) { grid-template-columns: repeat(3, 1fr); }
  }
  .options svg {
    display: block;
    width: 100%;
    height: 170px;
    padding: 32px;
    background: #fce4ea;
    border-radius: 16px;
    margin-bottom: 14px;
  }
  .final {
    display: grid;
    gap: 28px;
    align-items: center;
    @media (min-width: 768px) { grid-template-columns: 1fr 1fr; gap: 48px; }
  }
  .heart {
    --p: 0;
    width: 100%;
    max-height: 340px;
    overflow: visible;
  }
  .heart g { isolation: isolate; }
  .left { transform: translateX(calc((1 - var(--p)) * -20px)) rotate(calc((1 - var(--p)) * -14deg)); }
  .right {
    mix-blend-mode: multiply;
    transform: translateX(calc((1 - var(--p)) * 20px)) rotate(calc((1 - var(--p)) * 14deg));
  }
  .left, .right { transform-origin: 32px 32px; }
  .colours {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    margin: 56px 0 28px;
    border-radius: 16px;
    overflow: hidden;
    @media (min-width: 768px) { grid-template-columns: 2fr 1.4fr 1fr 1fr; }
  }
  .colours li {
    min-height: 150px;
    padding: 18px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    font-family: ${(p) => p.theme.fam.semibold};
    font-size: 15px;
    line-height: 1.3;
  }
  .colours b { font-family: ${(p) => p.theme.fam.bold}; font-size: 19px; }
  .rules { display: grid; gap: 24px; @media (min-width: 768px) { grid-template-columns: 1fr 1fr; gap: 48px; } }
`;

const HEART = "M50 88C24 68 8 52 8 32A21 21 0 0 1 50 24 21 21 0 0 1 92 32C92 52 76 68 50 88Z";

const options = [
  {
    name: "Heart Cross",
    text: "Care and clinical trust in one shape. It reads instantly at app-icon size.",
    art: (
      <>
        <path d={HEART} fill={RED} />
        <path d="M50 32v32M34 48h32" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "Pulse Heart",
    text: "A heartbeat running through an open heart. It feels live, like a consult in progress.",
    art: (
      <>
        <path d={HEART} fill="none" stroke={RED} strokeWidth="8" strokeLinejoin="round" />
        <path d="M20 48h20l6-13 8 26 6-15h20" fill="none" stroke={WINE} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    name: "D Cross",
    text: "The D of Doctera holding a medical cross. The most ownable, but it needs the name beside it at first.",
    art: (
      <>
        <path d="M18 12h28a38 38 0 0 1 0 76H18Z" fill="none" stroke={RED} strokeWidth="11" strokeLinejoin="round" />
        <path d="M48 34v32M32 50h32" stroke={WINE} strokeWidth="9" strokeLinecap="round" />
      </>
    ),
  },
];

const colours = [
  { name: "Doctera Red", use: "Logo, buttons and key highlights", bg: RED, fg: "#fff" },
  { name: "Wine", use: "Main text and dark screens", bg: WINE, fg: "#fff6f8" },
  { name: "Rose", use: "Accents and charts", bg: "#F06A8A", fg: WINE },
  { name: "Verified Teal", use: "Success and dispensed only", bg: "#0F7B6C", fg: "#fff" },
];

/** Branding story, taken from the Doctera brand document and logo kit. */
export function DocteraStory() {
  const heartRef = useScrollProgress({ mode: "enter", end: 0.7 });
  return (
    <Story aria-label="How we planned the Doctera brand">
      <h3>How we planned the Doctera brand</h3>
      <p>
        We wanted a medical brand that feels human. We started with three
        symbols and weighed what each one said, and how well it held up small.
      </p>
      <div className="options">
        {options.map((o) => (
          <div key={o.name}>
            <svg viewBox="0 0 100 100" aria-hidden>{o.art}</svg>
            <h4>{o.name}</h4>
            <p>{o.text}</p>
          </div>
        ))}
      </div>

      <div className="final">
        <svg ref={heartRef} className="heart" viewBox="0 0 64 64" role="img" aria-label="The final Doctera symbol">
          <g>
            <path className="left" fill="#F06A8A" d="M8.161 22.919 L22.161 50.919 A11 11 0 0 0 41.839 41.081 L27.839 13.081 A11 11 0 0 0 8.161 22.919 Z" />
            <path className="right" fill={RED} d="M55.839 22.919 L41.839 50.919 A11 11 0 0 1 22.161 41.081 L36.161 13.081 A11 11 0 0 1 55.839 22.919 Z" />
          </g>
        </svg>
        <div>
          <h4>The final mark: Meeting Heart</h4>
          <p>
            Two shapes meet and overlap to make the heart. It always comes first,
            before the name. In the name, the red "c" makes "doc" read first.
          </p>
        </div>
      </div>

      <ul className="colours">
        {colours.map((c) => (
          <li key={c.name} style={{ background: c.bg, color: c.fg }}>
            <b>{c.name}</b>
            {c.use}
          </li>
        ))}
      </ul>
      <div className="rules">
        <div>
          <h4>Red is never the only warning</h4>
          <p>Red means brand and action here, so a medical alert always comes with an icon and words as well.</p>
        </div>
        <div>
          <h4>One kit for every screen</h4>
          <p>The finished kit covers web, iOS, Android and social previews, with versions for light and dark backgrounds.</p>
        </div>
      </div>
    </Story>
  );
}
