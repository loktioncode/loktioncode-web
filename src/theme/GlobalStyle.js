import { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`
html, body, div, span, applet, object, iframe,
blockquote, pre,
a, abbr, acronym, address, big, cite, code,
del, dfn, em, img, ins, kbd, q, s, samp,
small, strike, strong, sub, sup, tt, var,
b, u, i, center,
dl, dt, dd, ol, ul, li,
fieldset, form, label, legend,
table, caption, tbody, tfoot, thead, tr, th, td,
article, aside, canvas, details, embed,
figure, figcaption, footer, header, hgroup,
menu, nav, output, ruby, section, summary,
time, mark, audio, video {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 100%;
  font: inherit;
  vertical-align: baseline;
}
* {
  margin: 0;
  box-sizing: border-box;
}
article, aside, details, figcaption, figure,
footer, header, hgroup, menu, nav, section {
  display: block;
}
a {
  text-decoration: none;
  color: inherit;
}
body {
  line-height: 1.45;
  margin: 0;
  overflow-x: hidden;
  font-family: ${(p) => p.theme.fam.regular}, system-ui, sans-serif;
  background: ${(p) => p.theme.color.paper};
  color: ${(p) => p.theme.color.ink};
}

html {
  scroll-behavior: smooth;
  --contact-bar: 0px;
  --pit-block: 72px; /* the blocks that fall into sections (Home/BlockPit.js) */
}
@media (max-width: 679px) {
  html { --pit-block: 54px; }
}
/* Phones: room for the fixed chat / email bar (see components/ContactBar.js) */
@media (max-width: 768px) {
  html { --contact-bar: 68px; }
  body { padding-bottom: calc(var(--contact-bar) + env(safe-area-inset-bottom, 0px)); }
}

main {
  padding-top: 72px;
}
main:focus { outline: none; }
:focus-visible {
  outline: 3px solid ${(p) => p.theme.color.ink};
  outline-offset: 2px;
}
/* Pictures out of view stand still (see hooks/offscreen.js) */
[data-off] * {
  animation-play-state: paused !important;
}
section[id] {
  scroll-margin-top: 80px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}

/* Entrances wait until the page-change blocks lift (see components/PageTransition.js) */
.page-covered main * {
  animation-play-state: paused !important;
}

ol, ul {
  list-style: none;
}

blockquote, q {
  quotes: none;
}

blockquote:before, blockquote:after,
q:before, q:after {
  content: '';
  content: none;
}

table {
  border-collapse: collapse;
  border-spacing: 0;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;

export default GlobalStyle;
