import React, { useState } from "react";
import styled from "styled-components";
import BlockPit, { PIT_MEDIA, PIT_ROOM } from "./BlockPit";
import { BLOCK_PLAN } from "../../constants/blockPlan";
import { Link } from "react-router-dom";
import { useScrollProgress } from "../../hooks/scroll";

const Wrapper = styled.section`
  position: relative;
  z-index: 0;
  padding: clamp(36px, 6vh, 64px) 20px;
  @media (min-width: 992px) {
    padding-left: 40px;
    padding-right: 40px;
  }
  ${PIT_MEDIA} { padding-bottom: calc(${PIT_ROOM} + 12px); }
  .statement {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(2rem, 5.6vw, 5.2rem);
    line-height: 1.08;
    letter-spacing: -0.02em;
    max-width: none;
  }
  .statement span {
    color: #8f86a0;
    transition: color 0.35s;
  }
  .lead {
    font-family: ${(p) => p.theme.fam.medium};
    font-size: clamp(1.1rem, 1.6vw, 1.35rem);
    color: ${(p) => p.theme.color.inkMuted};
    max-width: 32em;
    margin-top: 20px;
  }
  .more {
    display: inline-block;
    margin-top: 20px;
    padding: 12px 22px;
    border-radius: 14px;
    background: ${(p) => p.theme.color.ink};
    color: #fff;
    font-family: ${(p) => p.theme.fam.bold};
  }
  .more:focus-visible {
    outline: 3px solid ${(p) => p.theme.color.sky};
    outline-offset: 2px;
  }
`;

const INK = "#2e2640";
/* [text, colour once read] */
const WORDS = [
  ...[..."We write the".split(" ")].map((w) => [w, INK]),
  ["code,", "#0f766e"],
  ...[..."design the".split(" ")].map((w) => [w, INK]),
  ["electronics", "#d9468f"],
  ...[..."and model the".split(" ")].map((w) => [w, INK]),
  ["enclosure,", "#d9480f"],
  ...[..."so the finished product works as one.".split(" ")].map((w) => [w, INK]),
];

function About() {
  const [read, setRead] = useState(0);
  const ref = useScrollProgress({
    mode: "enter",
    end: 0.95,
    onProgress: (p) => setRead(Math.round(Math.max(0, (p - 0.3) / 0.7) * WORDS.length)),
  });
  return (
    <Wrapper id="about">
      <BlockPit {...BLOCK_PLAN.about} />
      <p className="statement" ref={ref}>
        {WORDS.map(([word, color], i) => (
          <React.Fragment key={i}>
            <span style={i < read ? { color } : undefined}>{word}</span>{" "}
          </React.Fragment>
        ))}
      </p>
      <p className="lead">
        We are led by Elisha Bere, a software and IoT engineer who takes
        products from first idea to finished device. Elisha leads every build
        across the app, the electronics and the 3D-designed case, so you deal
        with one team from prototype to launch.
      </p>
      <Link className="more" to="/about">
        More about us
      </Link>
    </Wrapper>
  );
}

export default About;
