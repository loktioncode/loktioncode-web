import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { FiArrowUp } from "react-icons/fi";

/* Phones have the contact bar here instead. */
const Button = styled.button`
  display: none;
  @media (min-width: 769px) { display: flex; }
  position: fixed;
  right: 28px;
  bottom: 28px;
  z-index: 97;
  align-items: center;
  gap: 8px;
  padding: 14px 20px 14px 16px;
  border-radius: 99px;
  border: 2px solid ${(p) => p.theme.color.ink};
  background: ${(p) => p.theme.color.yellow};
  color: ${(p) => p.theme.color.ink};
  font-family: ${(p) => p.theme.fam.bold};
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  opacity: ${(p) => (p.$on ? 1 : 0)};
  visibility: ${(p) => (p.$on ? "visible" : "hidden")};
  transform: translateY(${(p) => (p.$on ? 0 : "16px")});
  transition: opacity 0.25s, transform 0.35s ${(p) => p.theme.ease.out}, visibility 0.25s, background 0.2s;
  &:hover { background: ${(p) => p.theme.color.tangerine}; }
  &:focus-visible {
    outline: 3px solid ${(p) => p.theme.color.sky};
    outline-offset: 2px;
  }
`;

function BackToTop() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => setOn(window.scrollY > window.innerHeight * 0.8);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  return (
    <Button type="button" $on={on} onClick={() => window.scrollTo({ top: 0 })}>
      <FiArrowUp size={18} aria-hidden />
      Back to top
    </Button>
  );
}

export default BackToTop;
