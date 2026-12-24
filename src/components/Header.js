import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import styled from "styled-components";
import Logo from "./Logo";
import SocialLinks from "./SocialLinks";

/* Sections to observe for scroll-spy (in page order) */
const SPY_IDS = ["hero", "services", "about", "team", "contact"];

const Nav = styled.nav`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  padding: 10px 18px;
  min-height: 72px;
  z-index: 100;
  view-transition-name: site-nav;
  background: #fff;
  border-bottom: 1px solid rgba(15, 17, 20, 0.07);
  display: flex;
  justify-content: space-between;
  align-items: center;
  @media (min-width: 768px) {
    padding: 16px 24px;
  }
  @media (min-width: 1200px) {
    padding: 10px 34px;
  }
  .logo-link {
    display: flex;
    align-items: center;
    max-width: min(220px, 55vw);
    @media (min-width: 992px) {
      max-width: 260px;
    }
  }
`;

const Menu = styled.ul`
  list-style: none;
  display: flex;
  gap: 8px;
  li {
    margin: 0 6px;
    width: max-content;
    position: relative;
    a {
      font-family: ${(p) => p.theme.fam.bold};
      font-size: 15px;
      letter-spacing: 0.01em;
      display: block;
      width: max-content;
      position: relative;
      padding-bottom: 3px;
      transition: opacity 0.22s ${(p) => p.theme.ease.out};
      &::after {
        content: "";
        position: absolute;
        bottom: 0;
        left: 0;
        width: 0;
        height: 2.5px;
        border-radius: 99px;
        background: currentColor;
        transition: width 0.28s ${(p) => p.theme.ease.out};
      }
      &:hover { opacity: 0.75; }
      &:hover::after,
      &.active::after { width: 100%; }
      &.active { opacity: 1; }
      @media (min-width: 1200px) {
        font-size: 16px;
      }
    }
    &:nth-child(1) a { color: #c93f3f; }
    &:nth-child(2) a { color: #a84f00; }
    &:nth-child(3) a { color: #0f766e; }
    &:nth-child(4) a { color: #6552b5; }
    &:nth-child(5) a { color: #d9468f; }
  }
  @media (max-width: 768px) {
    display: none;
  }
`;

const NavIcon = styled.button`
  background: none;
  cursor: pointer;
  border: none;
  border-radius: 10px;
  padding: 8px;
  @media (min-width: 769px) {
    display: none;
  }
`;

/* Deep shades of the logo colours, so they stand out on white. */
const LINES = ["#c93f3f", "#0f766e", "#b8326f"];

const Line = styled.span`
  display: block;
  border-radius: 50px;
  width: 26px;
  height: 4px;
  margin: 5px;
  transition: transform 0.35s ${(p) => p.theme.ease.out}, opacity 0.2s;
  /* Open: the outer lines cross, the middle one goes. */
  ${(p) => p.$open && `
    &:nth-child(1) { transform: translateY(9px) rotate(45deg); }
    &:nth-child(2) { opacity: 0; transform: scaleX(0); }
    &:nth-child(3) { transform: translateY(-9px) rotate(-45deg); }
  `}
`;

/* Phones: a full page in the style of the home page's "Our work" list. */
const Overlay = styled.div`
  position: fixed;
  top: 72px;
  left: 0;
  right: 0;
  bottom: calc(var(--contact-bar) + env(safe-area-inset-bottom, 0px));
  z-index: 99;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 20px;
  overflow-y: auto;
  background: ${(p) => p.theme.color.paper};
  clip-path: inset(0 0 ${(p) => (p.$open ? "0" : "100%")} 0);
  /* Closed links must not be reachable by keyboard. */
  visibility: ${(p) => (p.$open ? "visible" : "hidden")};
  transition: clip-path 0.45s ${(p) => p.theme.ease.out}, visibility 0.45s;
  @media (min-width: 769px) {
    display: none;
  }
`;

const OverlayMenu = styled.ul`
  list-style: none;
  li {
    border-top: 2px solid ${(p) => p.theme.color.ink};
    opacity: ${(p) => (p.$open ? 1 : 0)};
    transform: translateY(${(p) => (p.$open ? "0" : "24px")});
    transition: opacity 0.35s, transform 0.5s ${(p) => p.theme.ease.out};
    transition-delay: ${(p) => (p.$open ? "calc(80ms + var(--i) * 55ms)" : "0s")};
  }
  li:last-child { border-bottom: 2px solid ${(p) => p.theme.color.ink}; }
  a {
    display: block;
    padding: 16px 0;
    color: ${(p) => p.theme.color.ink};
    background: linear-gradient(var(--c), var(--c)) no-repeat left / 0% 100%;
    transition: background-size 0.4s ${(p) => p.theme.ease.out},
      padding 0.4s ${(p) => p.theme.ease.out};
    -webkit-tap-highlight-color: transparent;
    &.active, &:active, &:focus-visible {
      background-size: 100% 100%;
      padding-left: 16px;
      padding-right: 16px;
    }
  }
  .name {
    display: block;
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(2.1rem, 11vw, 3.2rem);
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .kind {
    display: block;
    margin-top: 4px;
    font-family: ${(p) => p.theme.fam.semibold};
    font-size: 1rem;
  }
`;

/* The first stop for keyboard and screen reader users. Hidden until focused. */
const SkipLink = styled.a`
  position: fixed;
  left: 12px;
  top: 12px;
  z-index: 101;
  padding: 12px 18px;
  border-radius: 12px;
  background: ${(p) => p.theme.color.ink};
  color: #fff;
  font-family: ${(p) => p.theme.fam.bold};
  &:not(:focus) { transform: translateY(-200%); }
`;
const skipToContent = (e) => {
  e.preventDefault();
  const main = document.querySelector("main");
  if (!main) return;
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
  main.scrollIntoView();
};

const MENU = [
  { name: "Services", kind: "Software and smart devices", c: "#ff9d9d", href: "/#services" },
  { name: "About", kind: "Who we are and how we work", c: "#ffd23f", to: "/about" },
  { name: "Our work", kind: "Products we have built", c: "#4ecdc4", to: "/portfolio" },
  { name: "Blog", kind: "Notes from Elisha", c: "#c5bdf0", href: "https://elisha.loktioncode.org/", out: true },
];

const Actions = styled.div`
  display: none;
  @media (min-width: 769px) {
    display: flex;
    align-items: center;
    gap: 10px;
  }
`;

const navActive = ({ isActive }) => (isActive ? "active" : undefined);

function useScrollSpy(page) {
  const [active, setActive] = useState("hero");
  useEffect(() => {
    const observers = SPY_IDS.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        /* fire when the section crosses roughly the upper-third of the viewport */
        { rootMargin: "-20% 0px -70% 0px" }
      );
      obs.observe(el);
      return { obs, el };
    });
    return () => observers.forEach((o) => o && o.obs.unobserve(o.el));
  }, [page]); // each page has its own sections
  return active;
}

function Header({ page }) {
  const [toggle, toggleNav] = useState(false);
  const location = useLocation();
  const activeSection = useScrollSpy(page);
  const isHome = location.pathname === "/";
  const close = () => toggleNav(false);
  const menuButton = useRef(null);
  /* From another page, the page change already starts at the top. */
  const goToHero = () => {
    close();
    if (isHome) window.scrollTo({ top: 0 });
  };

  /* Escape closes the phone menu and returns to its button. */
  useEffect(() => {
    if (!toggle) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      toggleNav(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [toggle]);

  const sectionActive = (id) =>
    isHome && activeSection === id ? "active" : undefined;

  return (
    <>
      <SkipLink href="#top" onClick={skipToContent}>Skip to content</SkipLink>
      <Nav aria-label="Main">
        <Link to="/" className="logo-link" aria-label="LOXIONCODE home" onClick={goToHero}>
          <Logo width={220} />
        </Link>
        
        <Menu>
          <li>
            <a href="/#services" className={sectionActive("services")}>
              Services
            </a>
          </li>
          <li>
            <NavLink className={navActive} to="/about">
              About
            </NavLink>
          </li>
          <li>
            <NavLink className={navActive} to="/portfolio">
              Our work
            </NavLink>
          </li>
          <li>
            <a href="https://elisha.loktioncode.org/" target="_blank" rel="noopener noreferrer">
              Blog
            </a>
          </li>
        </Menu>
        <Actions>
          <SocialLinks small />
        </Actions>
        <NavIcon
          ref={menuButton}
          type="button"
          aria-label={toggle ? "Close menu" : "Open menu"}
          aria-expanded={toggle}
          aria-controls="site-menu"
          onClick={() => toggleNav(!toggle)}
        >
          {LINES.map((color) => (
            <Line key={color} $open={toggle} style={{ background: color }} />
          ))}
        </NavIcon>
      </Nav>

      <Overlay id="site-menu" $open={toggle}>
        <OverlayMenu $open={toggle}>
          {MENU.map(({ name, kind, c, to, href, out }, i) => {
            const words = (
              <>
                <span className="name">{name}</span>
                <span className="kind">{kind}</span>
              </>
            );
            return (
              <li key={name} style={{ "--c": c, "--i": i }}>
                {to ? (
                  <NavLink className={navActive} to={to} onClick={close}>
                    {words}
                  </NavLink>
                ) : (
                  <a
                    href={href}
                    className={out ? undefined : sectionActive("services")}
                    onClick={close}
                    {...(out && { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {words}
                  </a>
                )}
              </li>
            );
          })}
        </OverlayMenu>
        <div className="social">
          <SocialLinks />
        </div>
      </Overlay>
    </>
  );
}

export default Header;
