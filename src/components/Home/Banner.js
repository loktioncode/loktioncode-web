import React, { useEffect, useState } from "react";
import styled from "styled-components";
import HeroScene, { HeroHills } from "./HeroScene";
import BlockHeadline from "./BlockHeadline";
import LetterBox from "./LetterBox";
import { useReducedMotion } from "../../hooks/scroll";

const Wrapper = styled.section`
  position: relative;
  overflow: hidden;
  min-height: calc(100vh - 72px);
  min-height: calc(100svh - 72px);
  display: flex;
  flex-direction: column;
  padding: 28px 20px 16px;
  /* No art on phones, so the hero is only as tall as its words and letters. */
  @media (max-width: 767px) { min-height: 0; padding-top: 36px; }
  @media (min-width: 992px) {
    padding: 32px 40px 24px;
  }
  .intro {
    position: relative;
    flex: 1;
    display: grid;
    align-items: center;
    gap: 8px;
    @media (min-width: 992px) {
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
      gap: 32px;
    }
  }
  .scene {
    height: 300px;
    @media (max-width: 767px) { display: none; }
    @media (min-width: 992px) {
      height: min(54vh, 500px);
    }
  }
  h1 {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(2.5rem, 5.7vw, 5.4rem);
    line-height: 0.98;
    letter-spacing: -0.02em;
    color: ${(p) => p.theme.color.ink};
    text-wrap: balance;
  }
  /* Pixel-art lettering, like the games it talks about */
  h1 .pixel {
    font-family: "Pixelify Sans", ${(p) => p.theme.fam.bold};
    font-weight: 700;
    letter-spacing: 0;
  }
  h1 em {
    font-style: normal;
    color: #d9480f;
  }
  h1 .software { color: #0f766e; }
  h1 .devices { color: ${(p) => p.theme.color.berry}; }
  p {
    font-family: ${(p) => p.theme.fam.medium};
    font-size: clamp(1.05rem, 1.5vw, 1.3rem);
    line-height: 1.45;
    color: ${(p) => p.theme.color.inkMuted};
    max-width: 29em;
    margin-top: 18px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 20px;
  }
`;

const Action = styled.a`
  font-family: ${(p) => p.theme.fam.bold};
  font-size: 17px;
  line-height: 1;
  padding: 16px 24px;
  border-radius: 99px;
  border: 2px solid ${(p) => p.theme.color.ink};
  color: ${(p) => p.theme.color.ink};
  background: ${(p) => (p.$solid ? p.theme.color.yellow : "transparent")};
  transition: background 0.2s;
  &:hover { background: ${(p) => (p.$solid ? p.theme.color.tangerine : "#fff")}; }
`;

const HEADLINES = [
  <>
    We build <span className="software">software</span> and the{" "}
    <span className="devices">devices</span> it runs on.
  </>,
  <span className="pixel">
    Ooh, and we build <em>games</em> too...
  </span>,
];

/* After the first line, these include about 8s of crumbling and rebuilding. */
const FIRST_MS = 8000;
const MAIN_MS = 19000;
const GAMES_MS = 17000;
const ROUNDS = 4; // then the main line stays put

/** True while the games line is showing. */
function useGamesLine(off) {
  const [turn, setTurn] = useState(0);
  const games = !off && turn % 2 === 1;
  useEffect(() => {
    if (off || turn >= ROUNDS * 2) return undefined;
    const timer = setTimeout(() => setTurn(turn + 1), games ? GAMES_MS : turn === 0 ? FIRST_MS : MAIN_MS);
    return () => clearTimeout(timer);
  }, [off, turn, games]);
  return games;
}

function Banner() {
  const reduced = useReducedMotion();
  const games = useGamesLine(reduced);
  return (
    <Wrapper id="hero">
      <HeroHills />
      <div className="intro">
        <div>
          <BlockHeadline
            active={games ? 1 : 0}
            lines={HEADLINES}
            label="We build software and the devices it runs on. We build games too."
          />
          <p>
            LOXIONCODE is a software engineering and IoT studio. We make the app,
            the device and everything that connects them.
            {reduced && " And we build games too."}
          </p>
          <div className="actions">
            <Action $solid href="#contact">Get in touch</Action>
            <Action href="#services">What we do</Action>
          </div>
        </div>
        <div className="scene">
          <HeroScene game={games} />
        </div>
      </div>
      <LetterBox />
    </Wrapper>
  );
}

export default Banner;
