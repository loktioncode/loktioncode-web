import React from "react";
import styled from "styled-components";
import { FaGithub, FaTiktok, FaYoutube } from "react-icons/fa";

const Row = styled.div`
  display: flex;
  gap: ${(p) => (p.$small ? "8px" : "12px")};
`;

const Icon = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${(p) => (p.$small ? 40 : 44)}px;
  height: ${(p) => (p.$small ? 40 : 44)}px;
  border-radius: 12px;
  border: 1.5px solid ${(p) => p.$border};
  background: ${(p) => p.$bg};
  color: ${(p) => p.$color};
  transition: transform 0.22s ${(p) => p.theme.ease.out},
    box-shadow 0.22s ${(p) => p.theme.ease.out};
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px ${(p) => p.$shadow};
  }
  &:focus-visible {
    outline: 3px solid ${(p) => p.theme.color.ink};
    outline-offset: 2px;
  }
`;

const SOCIALS = [
  {
    label: "YouTube",
    href: "https://www.youtube.com/@loktioncode/shorts",
    Icon: FaYoutube,
    $bg: "#fff1f1",
    $color: "#e00000",
    $border: "#fecaca",
    $shadow: "rgba(224,0,0,0.2)",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@loktioncode_zw",
    Icon: FaTiktok,
    $bg: "#eefcfb",
    $color: "#111111",
    $border: "#a5ece6",
    $shadow: "rgba(17,17,17,0.18)",
  },
  {
    label: "GitHub",
    href: "https://github.com/loktioncode/",
    Icon: FaGithub,
    $bg: "#f6f8fa",
    $color: "#24292f",
    $border: "rgba(15,17,20,0.14)",
    $shadow: "rgba(15,17,20,0.15)",
  },
];

/** Company social links, used in the menu and the footer. */
function SocialLinks({ small }) {
  return (
    <Row $small={small}>
      {SOCIALS.map(({ label, href, Icon: Glyph, ...colours }) => (
        <Icon
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          $small={small}
          {...colours}
        >
          <Glyph size={small ? 18 : 20} aria-hidden />
        </Icon>
      ))}
    </Row>
  );
}

export default SocialLinks;
