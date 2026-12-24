import React from "react";
import styled from "styled-components";
import BlockPit, { PIT_MEDIA, PIT_ROOM } from "./BlockPit";
import { BLOCK_PLAN } from "../../constants/blockPlan";
import { Link } from "react-router-dom";

const Wrapper = styled.section`
  position: relative;
  z-index: 0;
  padding: 0 20px clamp(36px, 6vh, 60px);
  @media (min-width: 992px) {
    padding-left: 40px;
    padding-right: 40px;
  }
  ${PIT_MEDIA} { padding-bottom: calc(${PIT_ROOM} + 12px); }
  h2 {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(1.4rem, 2.4vw, 2rem);
    margin-bottom: 14px;
  }
  li { border-top: 2px solid ${(p) => p.theme.color.ink}; }
  li:last-child { border-bottom: 2px solid ${(p) => p.theme.color.ink}; }
  a {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 24px;
    padding: 14px 0;
    background: linear-gradient(var(--c), var(--c)) no-repeat left / 0% 100%;
    transition: background-size 0.45s ${(p) => p.theme.ease.out},
      padding 0.45s ${(p) => p.theme.ease.out};
    &:hover, &:focus-visible {
      background-size: 100% 100%;
      padding-left: 20px;
      padding-right: 20px;
    }
  }
  .name {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(2rem, 6vw, 5rem);
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .kind {
    font-family: ${(p) => p.theme.fam.semibold};
    font-size: clamp(1rem, 1.4vw, 1.2rem);
  }
`;

const work = [
  { id: "camera-case", name: "Taxi Safety Camera", kind: "Safer drivers, safer roads", c: "#ffd23f" },
  { id: "doctera", name: "Doctera", kind: "Remote doctor visits, app and brand", c: "#f9a8bb" },
  { id: "firimoni", name: "Firimoni", kind: "Crop sensors and farmer assistant", c: "#4ecdc4" },
  { id: "rusero", name: "Rusero", kind: "Long-range UAVs", c: "#ffb84d" },
  { id: "healthpassport", name: "Health Passport", kind: "Offline-first clinic software", c: "#c5bdf0" },
  { id: "mutemo-ai", name: "Mutemo AI", kind: "Legal research assistant", c: "#ff9d9d" },
  { id: "bantu-pay", name: "Bantu Pay", kind: "Savings and loans app", c: "#f2a3cb" },
];

function Work() {
  return (
    <Wrapper>
      <BlockPit {...BLOCK_PLAN.work} />
      <h2>Our work</h2>
      <ul>
        {work.map((w) => (
          <li key={w.id}>
            <Link to={`/portfolio#${w.id}`} style={{ "--c": w.c }}>
              <span className="name">{w.name}</span>
              <span className="kind">{w.kind}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}

export default Work;
