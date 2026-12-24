import React, { useEffect } from "react";
import styled, { keyframes } from "styled-components";
import Who from "../components/OurBrand/Who";
import { COMPANY } from "../constants/company";

const drop = keyframes`
  from { transform: translateY(-120%) rotate(-24deg); opacity: 0; }
  70% { transform: translateY(5%) rotate(3deg); opacity: 1; }
  to { transform: none; opacity: 1; }
`;

const Page = styled.main`
  /* top space clears the fixed menu bar */
  padding: 104px 20px 0;
  @media (min-width: 992px) {
    padding: 128px 40px 0;
  }
  h1,
  h2 {
    font-family: ${(p) => p.theme.fam.bold};
    letter-spacing: -0.02em;
  }
`;

const Intro = styled.section`
  display: grid;
  gap: 28px;
  align-items: center;
  padding-bottom: 32px;
  @media (min-width: 992px) {
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    padding-bottom: 48px;
  }
  h1 {
    font-size: clamp(2.6rem, 6vw, 5.2rem);
    line-height: 1;
    color: ${(p) => p.theme.color.ink};
    margin-bottom: 20px;
  }
  h1 span { color: #0f766e; }
  p {
    font-family: ${(p) => p.theme.fam.medium};
    font-size: clamp(1.1rem, 1.6vw, 1.35rem);
    line-height: 1.5;
    color: ${(p) => p.theme.color.inkMuted};
    max-width: 32em;
    margin: 0;
  }
  .year {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 3%;
    padding-bottom: 10px;
    border-bottom: 6px solid ${(p) => p.theme.color.ink};
  }
  .year svg {
    width: 100%;
    display: block;
    animation: ${drop} 0.8s ${(p) => p.theme.ease.out} backwards;
    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }
  }
`;

const Pair = styled.section`
  display: grid;
  gap: 20px;
  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
`;

const Panel = styled.article`
  border-radius: 32px;
  padding: clamp(24px, 4vw, 48px);
  background: ${(p) => p.$bg};
  color: #fff;
  svg {
    width: clamp(110px, 14vw, 170px);
    display: block;
    margin-bottom: 24px;
  }
  h2 {
    font-size: clamp(1.8rem, 3.4vw, 3rem);
    line-height: 1.05;
    margin-bottom: 12px;
  }
  p {
    font-family: ${(p) => p.theme.fam.medium};
    font-size: clamp(1.15rem, 1.8vw, 1.5rem);
    line-height: 1.4;
    margin: 0;
    max-width: 24em;
  }
`;

const Details = styled.section`
  margin: 20px 0 40px;
  border-radius: 32px;
  padding: clamp(24px, 4vw, 40px) clamp(24px, 4vw, 48px);
  background: #ffd23f;
  color: ${(p) => p.theme.color.ink};
  dl {
    display: grid;
    gap: 20px;
    margin: 0;
    @media (min-width: 768px) {
      grid-auto-flow: column;
      justify-content: space-between;
    }
  }
  dt {
    font-family: ${(p) => p.theme.fam.medium};
    font-size: 1rem;
  }
  dd {
    margin: 0;
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(1.4rem, 2.4vw, 2.1rem);
    line-height: 1.15;
  }
`;

const Two = ({ main, dark }) => (
  <>
    <path d="M100 50 46 100H0L64 50Z" fill={dark} />
    <path d="M0 50a50 50 0 0 1 100 0H64a14 14 0 0 0-28 0Z" fill={main} />
    <rect y="70" width="100" height="30" rx="4" fill={main} />
    <path d="M36 70H80L46 100H0Z" fill={dark} />
  </>
);

const Zero = ({ main, dark }) => (
  <>
    <path
      fillRule="evenodd"
      d="M0 50a50 50 0 1 0 100 0a50 50 0 1 0-100 0ZM36 50a14 14 0 1 1 28 0a14 14 0 1 1-28 0Z"
      fill={main}
    />
    <path d="M50 0a50 50 0 0 1 50 50H64a14 14 0 0 0-14-14Z" fill={dark} />
  </>
);

const One = ({ main, dark }) => (
  <>
    <path d="M32 0H64a4 4 0 0 1 4 4V74H32V36H12a4 4 0 0 1-4-4V28Z" fill={main} />
    <path d="M32 0V36H12a4 4 0 0 1-4-4V28Z" fill={dark} />
    <rect x="8" y="70" width="84" height="30" rx="4" fill={main} />
    <rect x="32" y="70" width="36" height="30" fill={dark} />
  </>
);

const YEAR = [
  [Two, "#ff6b6b", "#de4545"],
  [Zero, "#4ecdc4", "#24a79d"],
  [Two, "#ff9f1c", "#e87f00"],
  [One, "#9b8fd9", "#7466c0"],
];

function About() {
  useEffect(() => {
    const title = document.title;
    document.title = "About us | LOXIONCODE";
    window.scrollTo(0, 0);
    return () => {
      document.title = title;
    };
  }, []);

  return (
    <Page id="about-page">
      <Intro>
        <div>
          <h1>
            Big ideas, <span>built block by block.</span>
          </h1>
          <p>
            Since {COMPANY.founded}, LOXIONCODE has been turning ideas into
            software and connected devices. We write the code, design the
            electronics and shape the product people hold in their hands.
          </p>
        </div>
        <div className="year" role="img" aria-label={`Founded in ${COMPANY.founded}`}>
          {YEAR.map(([Digit, main, dark], i) => (
            <svg key={i} viewBox="0 0 100 100" style={{ animationDelay: `${i * 0.14}s` }} aria-hidden>
              <Digit main={main} dark={dark} />
            </svg>
          ))}
        </div>
      </Intro>

      <Pair>
        <Panel $bg="#0f766e">
          <svg viewBox="0 0 160 100" aria-hidden>
            <path d="M0 50C30 5 130 5 160 50C130 95 30 95 0 50Z" fill="#fff5eb" />
            <circle cx="80" cy="50" r="34" fill="#4ecdc4" />
            <path d="M80 16a34 34 0 0 1 34 34H80Z" fill="#ffd23f" />
            <circle cx="80" cy="50" r="16" fill="#2e2640" />
            <circle cx="87" cy="43" r="5" fill="#fff" />
          </svg>
          <h2>Our vision</h2>
          <p>{COMPANY.vision}</p>
        </Panel>
        <Panel $bg="#b8326f">
          <svg viewBox="0 0 160 100" aria-hidden>
            <rect x="4" y="68" width="48" height="32" rx="5" fill="#4ecdc4" />
            <rect x="56" y="68" width="48" height="32" rx="5" fill="#ffd23f" />
            <rect x="108" y="68" width="48" height="32" rx="5" fill="#ff9f1c" />
            <rect x="56" y="34" width="48" height="32" rx="5" fill="#9b8fd9" />
            <rect x="76" y="0" width="7" height="36" rx="3" fill="#fff5eb" />
            <path d="M83 1 118 12 83 24Z" fill="#ffd23f" />
          </svg>
          <h2>Our mission</h2>
          <p>{COMPANY.mission}</p>
        </Panel>
      </Pair>

      <Details aria-label="Company details">
        <dl>
          <div>
            <dt>Trading as</dt>
            <dd>{COMPANY.tradingName}</dd>
          </div>
          <div>
            <dt>Registered company</dt>
            <dd>{COMPANY.registeredName}</dd>
          </div>
          {COMPANY.registrationNumber && (
            <div>
              <dt>Registration number</dt>
              <dd>{COMPANY.registrationNumber}</dd>
            </div>
          )}
          <div>
            <dt>Founded</dt>
            <dd>{COMPANY.founded}</dd>
          </div>
        </dl>
      </Details>

      <Who />
    </Page>
  );
}

export default About;
