import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import * as THREE from "three";
import {
  createStage,
  disposeCase,
  fitDistance,
  loadCase,
  poseCase,
  visibleSphere,
} from "../../three/cameraCase";
import { useReducedMotion, useScrollProgress } from "../../hooks/scroll";

const STEPS = [
  { title: "Safer taxis. Safer roads.", text: "Our dual camera for local taxis keeps one eye on the road and one on the driver. Scroll to see inside." },
  { title: "Snaps together. No screws.", text: "Two shells click shut around a single core that holds both cameras in place." },
  { title: "Let's build yours next.", text: "We design the case, the electronics and the software together, so your product works as one." },
];

const FACTS = [
  ["2", "cameras"],
  ["0", "screws"],
  ["5", "printable parts"],
  ["15°", "tilt clicks"],
];

const Track = styled.section`
  height: ${(p) => (p.$still ? "auto" : "260vh")};
  background: ${(p) => p.theme.color.yellow};
  .pin {
    position: ${(p) => (p.$still ? "relative" : "sticky")};
    top: 0;
    height: 100vh;
    height: 100svh;
    overflow: hidden;
  }
  .stage, .stage canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .shapes {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .shapes .ring {
    transform-box: fill-box;
    transform-origin: center;
    transform: rotate(calc(var(--p, 0) * 200deg));
  }
  .shapes .wide { display: none; }
  @media (min-width: 992px) {
    .shapes .wide { display: block; }
    .shapes .tall { display: none; }
  }
  .facts {
    position: absolute;
    left: 20px;
    right: 20px;
    bottom: 16px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    @media (min-width: 992px) {
      left: 40px;
      right: auto;
      bottom: 32px;
      width: 46%;
      gap: 12px;
    }
  }
  .facts li {
    background: #fff;
    border-radius: 16px;
    padding: 10px 10px 12px;
    font-family: ${(p) => p.theme.fam.semibold};
    font-size: clamp(0.8rem, 1.2vw, 1.05rem);
    line-height: 1.15;
    @media (min-width: 992px) { padding: 16px 18px; }
  }
  .facts b {
    display: block;
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(1.6rem, 3.4vw, 3.2rem);
    line-height: 1;
  }
  .poster {
    position: absolute;
    object-fit: contain;
    top: 84px;
    left: 0;
    width: 100%;
    height: 48%;
    @media (min-width: 992px) {
      left: 46%;
      width: 50%;
      height: calc(100% - 110px);
    }
  }
  .step {
    position: absolute;
    left: 20px;
    right: 20px;
    bottom: 126px;
    opacity: 0;
    visibility: hidden;
    transform: translateY(28px);
    transition: opacity 0.35s, transform 0.5s ${(p) => p.theme.ease.out}, visibility 0.35s;
    &.on {
      opacity: 1;
      visibility: visible;
      transform: none;
    }
    @media (min-width: 992px) {
      left: 40px;
      right: auto;
      bottom: auto;
      top: calc(50% - 34px);
      width: 44%;
      transform: translateY(calc(-50% + 40px));
      &.on { transform: translateY(-50%); }
    }
  }
  .section-name {
    position: absolute;
    z-index: 1;
    left: 20px;
    top: 88px;
    padding: 10px 18px;
    border-radius: 14px;
    background: ${(p) => p.theme.color.ink};
    color: #fff;
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(1.15rem, 2vw, 1.7rem);
    line-height: 1;
    @media (min-width: 992px) {
      left: 40px;
      top: 104px;
      padding: 14px 22px;
    }
  }
  h3 {
    font-family: ${(p) => p.theme.fam.bold};
    font-size: clamp(2.3rem, 6.2vw, 6rem);
    line-height: 1;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
  p {
    font-family: ${(p) => p.theme.fam.medium};
    font-size: clamp(1.05rem, 1.6vw, 1.35rem);
    margin-top: 14px;
    max-width: 26em;
  }
  a {
    display: inline-block;
    margin-top: 18px;
    padding: 14px 22px;
    border-radius: 99px;
    background: ${(p) => p.theme.color.ink};
    color: #fff;
    font-family: ${(p) => p.theme.fam.bold};
    font-size: 17px;
    line-height: 1;
  }
`;

const smooth = THREE.MathUtils.smoothstep;

/** The client camera case, taken apart and put back together by scrolling. */
function CaseScroll() {
  const reduced = useReducedMotion();
  const stageRef = useRef(null);
  const progress = useRef(0);
  const renderRef = useRef(null);
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);

  const trackRef = useScrollProgress({
    mode: "pinned",
    onProgress: (p) => {
      progress.current = p;
      setStep(p < 0.28 ? 0 : p < 0.68 ? 1 : 2);
      renderRef.current?.();
    },
  });

  useEffect(() => {
    const el = stageRef.current;
    let stage;
    try {
      stage = createStage(el);
    } catch (e) {
      setFailed(true);
      return undefined;
    }
    const { renderer, scene, camera } = stage;
    const pivot = new THREE.Group();
    scene.add(pivot);
    let model = null;
    let closed;
    let open;
    let disposed = false;

    const render = () => {
      if (!model) return;
      const p = reduced ? 0.5 : progress.current;
      const amount = smooth(p, 0.12, 0.48) * (1 - smooth(p, 0.68, 0.96));
      poseCase(model, amount);
      model.position.copy(closed.center).lerp(open.center, amount).negate();
      pivot.rotation.y = 0.6 + p * 1.1 + smooth(p, 0.66, 1) * 2.6;
      const radius = THREE.MathUtils.lerp(closed.radius, open.radius, amount);
      const wide = el.clientWidth >= 992;
      camera.position
        .set(0, 0.36, 1)
        .setLength(fitDistance(camera, radius) * (wide ? THREE.MathUtils.lerp(1.02, 0.88, amount) : THREE.MathUtils.lerp(0.78, 0.84, amount)));
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      const wide = w >= 992;
      camera.aspect = w / h;
      /* Shift the object clear of the captions: right on desktop, up on phones. */
      camera.setViewOffset(w, h, wide ? -w * 0.22 : 0, wide ? -36 : h * 0.125, w, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    loadCase()
      .then((loaded) => {
        if (disposed) {
          disposeCase(loaded);
          return;
        }
        model = loaded;
        poseCase(model, 1);
        open = visibleSphere(model);
        poseCase(model, 0);
        closed = visibleSphere(model);
        pivot.add(model);
        renderRef.current = render;
        render();
      })
      .catch(() => !disposed && setFailed(true));

    return () => {
      disposed = true;
      renderRef.current = null;
      observer.disconnect();
      if (model) disposeCase(model);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced]);

  const current = reduced ? 1 : step;

  return (
    <Track ref={trackRef} $still={reduced} aria-label="Recent work">
      <div className="pin">
        <svg className="shapes wide" viewBox="0 0 1440 860" preserveAspectRatio="xMaxYMid slice" aria-hidden>
          <g className="wide">
            <circle cx="120" cy="860" r="380" fill="#ffdc66" />
            <g className="ring">
              <path fill="#ffe58c" fillRule="evenodd" d="M590 450a450 450 0 1 0 900 0a450 450 0 1 0-900 0ZM900 450a140 140 0 1 1 280 0a140 140 0 1 1-280 0Z" />
              <path fill="#fbbf24" d="M1040 0A450 450 0 0 1 1490 450H1180A140 140 0 0 0 1040 310Z" />
            </g>
          </g>
        </svg>
        <svg className="shapes tall" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <g className="tall">
            <circle cx="40" cy="844" r="250" fill="#ffdc66" />
            <g className="ring">
              <path fill="#ffe58c" fillRule="evenodd" d="M-45 300a240 240 0 1 0 480 0a240 240 0 1 0-480 0ZM125 300a70 70 0 1 1 140 0a70 70 0 1 1-140 0Z" />
              <path fill="#fbbf24" d="M195 60A240 240 0 0 1 435 300H265A70 70 0 0 0 195 230Z" />
            </g>
          </g>
        </svg>
        <div className="stage" ref={stageRef} aria-hidden />
        {failed && <img className="poster" src="/images/camera-case-cutout.webp" alt="Dual camera case" />}
        <h2 className="section-name">Recent work</h2>
        {STEPS.map((s, i) => (
          <div key={s.title} className={i === current ? "step on" : "step"}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            {(reduced || i === STEPS.length - 1) && (
              <Link to="/portfolio#camera-case">Explore it in 3D</Link>
            )}
          </div>
        ))}
        <ul className="facts">
          {FACTS.map(([value, label]) => (
            <li key={label}>
              <b>{value}</b>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </Track>
  );
}

export default CaseScroll;
