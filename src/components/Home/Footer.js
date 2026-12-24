import React from "react";
import styled from "styled-components";
import Paragraph from "../../styled/Paragraph";
import FooterLetters from "./FooterLetters";
import ContactButtons from "../ContactButtons";
import SocialLinks from "../SocialLinks";
import { COMPANY } from "../../constants/company";

const Wrapper = styled.footer`
  padding: 4% 20px 6%;
  @media (max-width: 991px) {
    text-align: center;
    .left > div, .right > * { justify-content: center; }
  }
  @media (min-width: 992px) {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 32px;
    padding: 3% 5% 5%;
    .left {
      width: 52%;
      max-width: 560px;
      display: flex;
      flex-direction: column;
    }
    .right {
      width: 36%;
      max-width: 340px;
    }
  }
  p {
    color: ${(p) => p.theme.color.inkMuted};
    font-size: 15px;
    font-family: ${(props) => props.theme.fam.medium};
    line-height: 1.55;
    margin-bottom: 12px;
  }
  .copy-lap {
    display: none;
    @media (min-width: 992px) {
      display: block;
      margin-top: 16px;
      font-size: 13px;
      color: ${(p) => p.theme.color.inkMuted};
    }
  }
  .copy-mob {
    margin-top: 24px;
    font-size: 13px;
    @media (min-width: 992px) {
      display: none;
    }
  }
  .right { margin-top: 28px; }
  .tagline {
    font-style: italic;
    font-family: ${(p) => p.theme.fam.bold};
    /* Always one line: sized to fit the narrowest phones. */
    white-space: nowrap;
    font-size: clamp(0.9rem, 5.1vw, 1.6rem);
    @media (min-width: 992px) { font-size: clamp(1.6rem, 2.6vw, 2rem); }
    line-height: 1.1;
    color: ${(p) => p.theme.color.ink};
  }
`;

const SocialsHeading = styled.h2`
  font-family: ${(p) => p.theme.fam.bold};
  font-size: 1rem;
  margin-bottom: 16px;
  color: ${(p) => p.theme.color.ink};
`;

function Footer() {
  return (
    <>
    <FooterLetters />
    <Wrapper id="contact">
      <div className="left">
        <p className="tagline">“Teamwork makes the dream work”</p>
        <Paragraph>
          From prototype to production.
        </Paragraph>
        <ContactButtons />
        <p className="copy-lap">
          © {new Date().getFullYear()} {COMPANY.tradingName}, a trading name of{" "}
          {COMPANY.registeredName}
          {COMPANY.registrationNumber && ` (Reg. ${COMPANY.registrationNumber})`}.
          <br />
          All rights reserved.
        </p>
      </div>

      <div className="right">
        <SocialsHeading>Follow us</SocialsHeading>
        <SocialLinks />
      </div>

      <p className="copy-mob">
        © {new Date().getFullYear()} {COMPANY.tradingName}, a trading name of{" "}
          {COMPANY.registeredName}
          {COMPANY.registrationNumber && ` (Reg. ${COMPANY.registrationNumber})`}.
          <br />
          All rights reserved.
      </p>
    </Wrapper>
    </>
  );
}

export default Footer;
