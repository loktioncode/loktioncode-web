import React from "react";
import styled from "styled-components";
import { FaWhatsapp } from "react-icons/fa";
import { FiMail } from "react-icons/fi";
import { mailtoHref, whatsappHref } from "../constants/contact";

/* Its height is --contact-bar (see theme/GlobalStyle.js), which pages leave free. */
const Bar = styled.div`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 98;
  height: calc(var(--contact-bar) + env(safe-area-inset-bottom, 0px));
  padding: 10px 16px calc(10px + env(safe-area-inset-bottom, 0px));
  display: flex;
  gap: 10px;
  background: rgba(255, 255, 255, 0.94);
  border-top: 1px solid rgba(15, 17, 20, 0.07);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  @media (min-width: 769px) {
    display: none;
  }
  a {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    border-radius: 99px;
    font-family: ${(p) => p.theme.fam.bold};
    font-size: 17px;
    line-height: 1;
    color: ${(p) => p.theme.color.ink};
    background: ${(p) => p.theme.color.mint};
  }
  a + a { background: ${(p) => p.theme.color.yellow}; }
  a:focus-visible {
    outline: 3px solid ${(p) => p.theme.color.ink};
    outline-offset: 2px;
  }
`;

/** WhatsApp and email, always within thumb's reach on phones. */
function ContactBar() {
  return (
    <Bar role="region" aria-label="Contact us">
      <a href={whatsappHref()} target="_blank" rel="noopener noreferrer">
        <FaWhatsapp size={22} aria-hidden />
        Let's chat
      </a>
      <a href={mailtoHref()}>
        <FiMail size={20} aria-hidden />
        Email
      </a>
    </Bar>
  );
}

export default ContactBar;
