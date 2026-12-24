import React, { Suspense, lazy, useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { FiArrowUpRight, FiAward } from "react-icons/fi";
import { TILE_ART } from "./tileArt";
import { DocteraCover, DocteraStory } from "./Doctera";

const StlViewer = lazy(() => import("./StlViewer"));

const u = (id, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const projects = [
  {
    id: "camera-case",
    tile: "#ffd23f",
    wide: true,
    summary: "One eye on the road, one on the driver. Take it apart in 3D.",
    category: "Road safety · IoT · 3D design",
    title: "Taxi Safety Camera",
    description:
      "A dual camera designed for local taxis, to help protect drivers and make roads safer. Two cameras sit back to back, one facing the road and one facing the driver. The shells snap together around a core that holds both boards, and the windscreen mount tilts in 15° clicks. Turn the model around, pull it apart, or look at one part at a time.",
    tags: [
      { label: "Taxi safety",       bg: "#fef2f2", color: "#991b1b", border: "#fecaca" },
      { label: "3D design",         bg: "#fff7ed", color: "#92400e", border: "#fed7aa" },
      { label: "OpenSCAD",          bg: "#fefce8", color: "#854d0e", border: "#fde68a" },
      { label: "3D-printable",      bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" },
      { label: "USB cameras",       bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" },
      { label: "Browser STL viewer", bg: "#faf5ff", color: "#6d28d9", border: "#ddd6fe" },
    ],
    accentColor: "#b45309",
    imgBg: "#f3f5f6",
    viewer: true,
  },
  {
    id: "doctera",
    tile: "#f9a8bb",
    wide: false,
    summary: "Doctor visits by video for clinics and pharmacies, and the brand behind them.",
    category: "HealthTech · Software · Brand design",
    title: "Doctera",
    description:
      "Remote care that puts a licensed doctor within reach of every clinic and pharmacy. A nurse checks the patient in and stays in the room, the doctor joins by video, and the pharmacy scans a signed prescription and dispenses it once. Patients are matched with doctors who speak their language. We are preparing a pilot in Zimbabwe.",
    tags: [
      { label: "Video consults",    bg: "#fff1f4", color: "#a3122a", border: "#fbc9d5" },
      { label: "QR prescriptions",  bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" },
      { label: "Language matching", bg: "#faf5ff", color: "#6d28d9", border: "#ddd6fe" },
      { label: "Cited AI answers",  bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" },
      { label: "Brand identity",    bg: "#fff1f4", color: "#a3122a", border: "#fbc9d5" },
    ],
    accentColor: "#a3122a",
    imgBg: "#fff6f8",
    Cover: DocteraCover,
    Story: DocteraStory,
  },
  {
    id: "firimoni",
    tile: "#7fded6",
    wide: false,
    summary: "Crop sensors and an AI assistant for farmers on WhatsApp.",
    category: "AgriTech · AI · IoT",
    categoryColor: "#16a34a",
    title: "Firimoni",
    description:
      "Firimoni connects IoT sensors monitoring real crop plots to a Gemini-powered agent that speaks to farmers over WhatsApp — in their language, with confidence scores. Three CNN-TensorFlow models diagnose tomato, potato, and maize disease. RAG embeds verified agronomic PDFs; when the agent is unsure it searches the web. Each farmer's personalised profile is stored per plot in Firebase. Built to serve marginalised growers across the SADC region.",
    tags: [
      { label: "Gemini API",     bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" },
      { label: "TensorFlow CNN", bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" },
      { label: "Firebase IoT",   bg: "#fff7ed", color: "#92400e", border: "#fed7aa" },
      { label: "RAG",            bg: "#faf5ff", color: "#6d28d9", border: "#ddd6fe" },
      { label: "WhatsApp API",   bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" },
      { label: "SADC",           bg: "#f0fdf4", color: "#166534", border: "#bbf7d0" },
    ],
    badge: "Shortlisted — Google AI Developer Competition 2024",
    link: "https://ai.google.dev/competition/projects/firimoni",
    linkLabel: "View on Google AI",
    accentColor: "#16a34a",
    imgBg: "#052e16",
    tint: "rgba(5,46,22,0.18)",
    /* tall left + two stacked right */
    images: [
      { src: u("photo-1625246333195-78d9c38ad449"), alt: "Smart greenhouse with IoT sensors", span: "span2" },
      { src: u("photo-1464226184884-fa280b87c399"), alt: "Green crop field" },
      { src: u("photo-1574943320219-553eb213f72d"), alt: "IoT sensor node on farm plant" },
    ],
  },
  {
    id: "rusero",
    tile: "#ffb84d",
    wide: false,
    summary: "Long-range UAVs for wildlife, farms and rescue.",
    category: "UAV · Autonomy · Vision AI",
    categoryColor: "#0369a1",
    title: "Rusero",
    description:
      "Rusero designs and builds long-endurance UAVs for missions where manned flight is impractical or unsafe. Thermal and day/night cameras with onboard AI detect poachers, identify stolen livestock, and locate missing people or animals from altitude. NDVI multi-spectral analysis delivers farm health reports over thousands of hectares per flight. Fully integrated telemetry, automated flight planning, and a ground-station dashboard with live feeds.",
    tags: [
      { label: "Long-range UAV",   bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" },
      { label: "Thermal imaging",  bg: "#fff7ed", color: "#92400e", border: "#fed7aa" },
      { label: "NDVI analysis",    bg: "#f0fdf4", color: "#166534", border: "#bbf7d0" },
      { label: "Object detection", bg: "#faf5ff", color: "#6d28d9", border: "#ddd6fe" },
      { label: "Anti-poaching",    bg: "#fef2f2", color: "#991b1b", border: "#fecaca" },
      { label: "Search & rescue",  bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
    ],
    accentColor: "#0369a1",
    imgBg: "#0c1a2e",
    tint: "rgba(12,26,46,0.22)",
    images: [
      { src: u("photo-1473968512647-3e447244af8f"), alt: "Professional drone in flight", span: "span2" },
      { src: u("photo-1530053969600-caed2596d242"), alt: "Aerial landscape view from drone" },
      { src: u("photo-1500382017468-9049fed747ef"), alt: "Aerial farm fields from above" },
    ],
  },
  {
    id: "healthpassport",
    tile: "#cfc8f3",
    wide: false,
    summary: "A patient ID and clinic assistant that work offline.",
    category: "HealthTech · Edge AI · RAG",
    categoryColor: "#7c3aed",
    title: "Health Passport",
    description:
      "Health Passport issues every patient a portable, privacy-respecting ID they carry across any clinic visit. At each clinic an on-premise edge node runs a RAG pipeline fed with medical-school curricula, drug interaction databases, and clinical guidelines — no cloud dependency, no internet required. Doctors get contextual decision support; patients keep continuity of care even between rural facilities. Designed for low-bandwidth, low-infrastructure healthcare settings.",
    tags: [
      { label: "RAG / LLM",          bg: "#faf5ff", color: "#6d28d9", border: "#ddd6fe" },
      { label: "Edge inference",      bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" },
      { label: "Universal patient ID",bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" },
      { label: "Offline-first",       bg: "#fff7ed", color: "#92400e", border: "#fed7aa" },
      { label: "Medical NLP",         bg: "#faf5ff", color: "#5b21b6", border: "#c4b5fd" },
      { label: "SADC clinics",        bg: "#f0fdf4", color: "#166534", border: "#bbf7d0" },
    ],
    accentColor: "#7c3aed",
    imgBg: "#1e1b4b",
    tint: "rgba(30,27,75,0.18)",
    images: [
      { src: u("photo-1576091160399-112ba8d25d1d"), alt: "Doctor reviewing patient data on tablet", span: "span2" },
      { src: u("photo-1559757175-5700dde675bc"),    alt: "Medical technology and devices" },
      { src: u("photo-1532938911079-1b06ac7ceec7"), alt: "Rural healthcare clinic setting" },
    ],
  },
  {
    id: "mutemo-ai",
    tile: "#ff9d9d",
    wide: false,
    summary: "A research assistant for lawyers and law students.",
    category: "LegalTech · AI Assistant · Education",
    categoryColor: "#0f766e",
    title: "Mutemo AI",
    description:
      "Mutemo AI is a legal intelligence assistant built for legal professionals and law students. It helps users navigate legal concepts faster, extract key points from legal materials, and get contextual guidance while researching or preparing legal work.",
    tags: [
      { label: "Legal AI",           bg: "#ecfeff", color: "#155e75", border: "#a5f3fc" },
      { label: "Law research",       bg: "#eff6ff", color: "#1e40af", border: "#bfdbfe" },
      { label: "Knowledge assistant",bg: "#f0fdfa", color: "#115e59", border: "#99f6e4" },
      { label: "Student support",    bg: "#faf5ff", color: "#6d28d9", border: "#ddd6fe" },
      { label: "Professional tools", bg: "#f8fafc", color: "#334155", border: "#cbd5e1" },
    ],
    link: "https://rol.loktioncode.org/",
    linkLabel: "Visit Mutemo AI",
    accentColor: "#0f766e",
    imgBg: "#042f2e",
    tint: "rgba(4,47,46,0.2)",
    images: [
      { src: u("photo-1450101499163-c8848c66ca85"), alt: "Law books and legal documents", span: "span2" },
      { src: u("photo-1589994965851-a8f479c573a9"), alt: "Law student studying with laptop" },
      { src: u("photo-1521790797524-b2497295b8a0"), alt: "Legal professional in office" },
    ],
  },
  {
    id: "bantu-pay",
    tile: "#9fd3f5",
    wide: true,
    summary: "Savings and loans for young people.",
    category: "FinTech · DeFi · Youth Finance",
    categoryColor: "#0ea5e9",
    title: "Bantu Pay",
    description:
      "Bantu Pay is a decentralized smart savings and loans app designed for young people. It enables low-cost digital finance, helps users grow stable savings, and supports accessible lending flows through secure, transparent blockchain-powered infrastructure.",
    tags: [
      { label: "Smart savings",      bg: "#f0f9ff", color: "#0c4a6e", border: "#bae6fd" },
      { label: "Decentralized loans",bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
      { label: "USDC",               bg: "#ecfeff", color: "#155e75", border: "#a5f3fc" },
      { label: "Cross-border",       bg: "#ecfdf5", color: "#065f46", border: "#a7f3d0" },
      { label: "Youth-first",        bg: "#fef9c3", color: "#854d0e", border: "#fde68a" },
    ],
    link: "https://bpay.loktioncode.org/",
    linkLabel: "Visit Bantu Pay",
    accentColor: "#0ea5e9",
    imgBg: "#082f49",
    tint: "rgba(8,47,73,0.2)",
    images: [
      { src: u("photo-1559526324-593bc073d938"), alt: "Mobile digital payments interface", span: "span2" },
      { src: u("photo-1563013544-824ae1b704d3"), alt: "Online payment and banking concept" },
      { src: u("photo-1579621970590-9d624316904b"), alt: "Young person using mobile finance app" },
    ],
  },
];

/* ─── Styled components ─────────────────────────────────── */

const Board = styled.section`
  padding: 28px 20px 40px;
  max-width: 1360px;
  margin: 0 auto;
  display: grid;
  gap: 16px;
  grid-auto-flow: dense;
  @media (min-width: 640px) { grid-template-columns: repeat(2, 1fr); }
  @media (min-width: 992px) {
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    padding: 32px 40px 48px;
  }
`;

const Tile = styled.article`
  background: ${(p) => p.$color};
  color: #2e2640;
  border-radius: 28px;
  overflow: hidden;
  scroll-margin-top: 92px;
  display: flex;
  flex-direction: column;
  @media (min-width: 640px) {
    grid-column: ${(p) => (p.$open ? "1 / -1" : "span 1")};
  }
  @media (min-width: 992px) {
    grid-column: ${(p) => (p.$open ? "1 / -1" : p.$wide ? "span 2" : "span 1")};
  }
`;

const Head = styled.button`
  flex: 1;
  width: 100%;
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
  cursor: pointer;
  padding: 24px;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: end;
  gap: 16px;
  min-height: ${(p) => (p.$open ? "0" : "300px")};
  &:focus-visible {
    outline: 4px solid #2e2640;
    outline-offset: -8px;
    border-radius: 28px;
  }
  .art {
    grid-column: 1 / -1;
    align-self: center;
    justify-self: center;
    svg {
      display: block;
      width: 210px;
      max-width: 100%;
      height: auto;
      overflow: visible;
    }
  }
  .a, .b { transition: transform 0.45s ${(p) => p.theme.ease.out}; }
  &:hover .a, &:focus-visible .a { transform: translate(-6%, -3%) rotate(-5deg); }
  &:hover .b, &:focus-visible .b { transform: translate(6%, -5%) rotate(5deg); }
  .a, .b { transform-box: fill-box; transform-origin: center; }
  .name {
    display: block;
    font-family: ${(p) => p.theme.fam.bold};
    font-size: ${(p) => (p.$open ? "clamp(2.2rem, 6vw, 5rem)" : "clamp(1.7rem, 2.6vw, 2.4rem)")};
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .summary {
    display: block;
    font-family: ${(p) => p.theme.fam.medium};
    font-size: 17px;
    line-height: 1.35;
    margin-top: 8px;
    max-width: 30em;
  }
  .plus {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    background: #2e2640;
    position: relative;
    transition: transform 0.45s ${(p) => p.theme.ease.out};
    transform: rotate(${(p) => (p.$open ? "135deg" : "0deg")});
    &::before, &::after {
      content: "";
      position: absolute;
      inset: 21px 12px;
      border-radius: 4px;
      background: ${(p) => p.$color};
    }
    &::after { transform: rotate(90deg); }
  }
`;

const Details = styled.div`
  padding: 0 12px 12px;
  display: grid;
  gap: 12px;
  @media (min-width: 992px) { padding: 0 20px 20px; gap: 20px; }
  .sheet {
    background: #fff;
    border-radius: 20px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    @media (min-width: 800px) {
      flex-direction: row;
      min-height: 440px;
    }
  }
  .unfold { animation: unfold 0.7s 0.12s ${(p) => p.theme.ease.out} backwards; }
  @keyframes unfold {
    from { clip-path: inset(0 100% 100% 0 round 60px); }
    to { clip-path: inset(0 0 0 0 round 20px); }
  }
`;

const Visual = styled.div`
  background: ${(p) => p.bg || "#0f172a"};
  flex-shrink: 0;
  width: 100%;
  min-height: 260px;
  position: relative;
  overflow: hidden;
  @media (min-width: 800px) {
    width: 52%;
    min-height: unset;
  }
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    background: ${(p) => p.tint || "transparent"};
    pointer-events: none;
    z-index: 1;
  }
`;

const Collage = styled.div`
  display: grid;
  width: 100%;
  height: 100%;
  min-height: 260px;
  grid-template-columns: 1.3fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 3px;
  @media (min-width: 800px) {
    min-height: 400px;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    display: block;
    transition: transform 600ms ${(p) => p.theme.ease.out};
  }
  &:hover img {
    transform: scale(1.05);
  }
  .span2 {
    grid-row: span 2;
  }
  @media (prefers-reduced-motion: reduce) {
    img { transition: none; }
    &:hover img { transform: none; }
  }
`;

const Body = styled.div`
  padding: 28px 24px 32px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  @media (min-width: 800px) {
    padding: 36px 32px;
    flex: 1;
  }
`;

const Category = styled.span`
  font-family: ${(p) => p.theme.fam.semibold};
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${(p) => p.color || "#6366f1"};
`;

const Desc = styled.p`
  font-family: ${(p) => p.theme.fam.medium};
  font-size: 15px;
  color: #4b5563;
  line-height: 1.65;
  max-width: 480px;
`;

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
`;

const Tag = styled.span`
  background: ${(p) => p.bg};
  color: ${(p) => p.color};
  font-family: ${(p) => p.theme.fam.semibold};
  font-size: 11px;
  letter-spacing: 0.04em;
  padding: 4px 10px;
  border-radius: 99px;
  border: 1px solid ${(p) => p.border};
`;

const BadgeRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fefce8;
  border: 1px solid #fde047;
  border-radius: 8px;
  padding: 8px 12px;
  font-family: ${(p) => p.theme.fam.semibold};
  font-size: 12px;
  color: #78350f;
  width: fit-content;
  svg { color: #f59e0b; flex-shrink: 0; }
`;

const ExternalLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: ${(p) => p.theme.fam.bold};
  font-size: 14px;
  color: ${(p) => p.color || "#0f1114"};
  border-bottom: 1.5px solid currentColor;
  padding-bottom: 1px;
  width: fit-content;
  margin-top: 4px;
  transition: opacity 0.2s;
  &:hover { opacity: 0.7; }
  svg { flex-shrink: 0; }
`;

/* ─── Component ─────────────────────────────────────────── */

function ProjectDetails({ p }) {
  return (
    <Details id={`${p.id}-details`} role="region" aria-label={`${p.title} details`}>
      <div className="sheet unfold">
        <Visual bg={p.imgBg} tint={p.tint}>
          {p.viewer ? (
            <Suspense fallback={<div style={{ minHeight: 480 }} />}>
              <StlViewer />
            </Suspense>
          ) : p.Cover ? (
            <p.Cover />
          ) : (
            <Collage>
              {p.images.map((img, i) => (
                <img key={i} src={img.src} alt={img.alt} className={img.span || ""} decoding="async" />
              ))}
            </Collage>
          )}
        </Visual>
        <Body>
          <Category color={p.accentColor}>{p.category}</Category>
          <Desc>{p.description}</Desc>
          <Tags>
            {p.tags.map((t) => (
              <Tag key={t.label} bg={t.bg} color={t.color} border={t.border}>
                {t.label}
              </Tag>
            ))}
          </Tags>
          {p.badge && (
            <BadgeRow>
              <FiAward size={14} aria-hidden />
              {p.badge}
            </BadgeRow>
          )}
          {p.link && (
            <ExternalLink href={p.link} target="_blank" rel="noopener noreferrer" color={p.accentColor}>
              {p.linkLabel} <FiArrowUpRight size={14} aria-hidden />
            </ExternalLink>
          )}
        </Body>
      </div>
      {p.Story && <p.Story />}
    </Details>
  );
}

/** A board of project blocks. The open project lives in the URL hash, so it can be shared. */
function OurPort() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const openId = hash.slice(1);
  const toggled = useRef(false);

  useEffect(() => {
    if (toggled.current) {
      toggled.current = false;
      return;
    }
    const target = openId && document.getElementById(openId);
    if (target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [openId]);

  const toggle = (id) => {
    const change = () => {
      toggled.current = true;
      flushSync(() =>
        navigate(id === openId ? "/portfolio" : `#${id}`, {
          replace: true,
          preventScrollReset: true,
        })
      );
      document.getElementById(id)?.scrollIntoView({
        behavior: "instant",
        block: id === openId ? "nearest" : "start",
      });
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !still) document.startViewTransition(change);
    else change();
  };

  return (
    <Board>
      {projects.map((p) => {
        const open = p.id === openId;
        return (
          <Tile
            key={p.id}
            id={p.id}
            $color={p.tile}
            $wide={p.wide}
            $open={open}
            style={{ viewTransitionName: `tile-${p.id}` }}
          >
            <Head
              type="button"
              $open={open}
              $color={p.tile}
              aria-expanded={open}
              aria-controls={open ? `${p.id}-details` : undefined}
              onClick={() => toggle(p.id)}
            >
              {!open && <span className="art">{TILE_ART[p.id]}</span>}
              <span>
                <span className="name">{p.title}</span>
                <span className="summary">{p.summary}</span>
              </span>
              <span className="plus" aria-hidden />
            </Head>
            {open && <ProjectDetails p={p} />}
          </Tile>
        );
      })}
    </Board>
  );
}

export default OurPort;
