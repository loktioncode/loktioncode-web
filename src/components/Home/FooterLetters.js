import React from "react";
import styled from "styled-components";
import { BLOCK_LETTERS, LETTER_GAP } from "../../constants/blockLetters";
import { useScrollProgress } from "../../hooks/scroll";

const Wrap = styled.div`
  --p: 0;
  overflow: hidden;
  padding: 12px 20px 0;
  @media (min-width: 992px) {
    padding: 24px 40px 0;
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
  }
  .rise {
    transform: translateY(calc((1 - var(--p)) * var(--d) * 1px));
  }
`;

/** The name climbs into place as the page ends. */
function FooterLetters() {
  const ref = useScrollProgress({ mode: "enter", end: 0.45 });
  let x = 0;
  const letters = BLOCK_LETTERS.map((l) => {
    const at = x;
    x += l.width + LETTER_GAP;
    return { ...l, at };
  });
  return (
    <Wrap ref={ref} aria-hidden>
      <svg viewBox={`0 0 ${x - LETTER_GAP} 100`}>
        {letters.map((l, i) => (
          <g key={i} transform={`translate(${l.at} 0)`}>
            <g
              className="rise"
              style={{ "--d": 110 + ((i * 7) % 10) * 22 }}
              dangerouslySetInnerHTML={{ __html: l.svg }}
            />
          </g>
        ))}
      </svg>
    </Wrap>
  );
}

export default FooterLetters;
