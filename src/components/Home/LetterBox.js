import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import Matter from "matter-js";
import { BLOCK_LETTERS, LETTER_GAP } from "../../constants/blockLetters";
import { useReducedMotion } from "../../hooks/scroll";

const { Bodies, Body, Composite, Engine, Sleeping } = Matter;
const STEP = 1000 / 60;
const REST_MS = 2200; // how long thrown letters lie around before going home
const HOME_MS = 800;

const Box = styled.div`
  position: relative;
  height: clamp(210px, 29vh, 290px);
  .floor {
    position: absolute;
    left: 0;
    right: 0;
    height: 6px;
    border-radius: 99px;
    background: ${(p) => p.theme.color.ink};
  }
  .letter {
    position: absolute;
    left: 0;
    top: 0;
    cursor: grab;
    touch-action: none;
    user-select: none;
    visibility: hidden;
    will-change: transform;
    &:active { cursor: grabbing; }
    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
  }
`;

const rowWidth = (row) =>
  row.reduce((sum, l) => sum + l.width, 0) + LETTER_GAP * (row.length - 1);

/** The name as toy blocks: they drop in, visitors can throw them, and they glide home. */
function LetterBox() {
  const boxRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const box = boxRef.current;
    const els = [...box.querySelectorAll(".letter")];
    const floors = [...box.querySelectorAll(".floor")];
    let engine;
    let items = [];
    let frame = 0;
    let visible = true;
    let grab = null;
    let homing = null;
    let timer = 0;
    let lastTime = 0;
    let lastWidth = 0;

    const paint = () => {
      items.forEach(({ el, body, w, h }) => {
        const { x, y } = body.position;
        el.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${body.angle}rad)`;
      });
    };

    const glide = (time) => {
      if (!homing.start) homing.start = time;
      const t = Math.min(1, (time - homing.start) / HOME_MS);
      const e = 1 - (1 - t) ** 4;
      items.forEach(({ body, home }, i) => {
        const from = homing.from[i];
        Body.setPosition(body, {
          x: from.x + (home.x - from.x) * e,
          y: from.y + (home.y - from.y) * e,
        });
        Body.setAngle(body, from.angle * (1 - e));
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngularVelocity(body, 0);
      });
      if (t === 1) {
        homing = null;
        items.forEach(({ body }) => Sleeping.set(body, true));
      }
    };

    const tick = (time) => {
      if (homing) {
        glide(time);
        paint();
        lastTime = time;
        frame = visible ? requestAnimationFrame(tick) : 0;
        return;
      }
      const steps = Math.min(3, Math.max(1, Math.round((time - lastTime) / STEP)));
      lastTime = time;
      for (let i = 0; i < steps; i += 1) {
        if (grab) {
          const { body, x, y } = grab;
          Body.setVelocity(body, {
            x: (x - body.position.x) * 0.3,
            y: (y - body.position.y) * 0.3,
          });
        }
        Engine.update(engine, STEP);
      }
      paint();
      const busy = grab || items.some(({ body }) => !body.isSleeping);
      frame = visible && busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!frame && visible) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const goHome = (delay) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (grab) return;
        homing = {
          start: 0,
          from: items.map(({ body }) => ({
            x: body.position.x,
            y: body.position.y,
            /* shortest way back to upright */
            angle: Math.atan2(Math.sin(body.angle), Math.cos(body.angle)),
          })),
        };
        wake();
      }, delay);
    };

    const build = (drop) => {
      grab = null;
      homing = null;
      clearTimeout(timer);
      const W = box.clientWidth;
      const H = box.clientHeight;
      lastWidth = W;
      const rows =
        W < 640 ? [BLOCK_LETTERS.slice(0, 6), BLOCK_LETTERS.slice(6)] : [BLOCK_LETTERS];
      const perRow = H / rows.length;
      const scale = Math.min(W / rowWidth(rows[0]), (perRow - 40) / 100);

      engine = Engine.create({ enableSleeping: true });
      engine.gravity.y = 1.4;
      const wall = (x, y, w, h) =>
        Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.9 });
      const bodies = [
        wall(-50, 0, 100, H * 12),
        wall(W + 50, 0, 100, H * 12),
        wall(W / 2, -H * 5, W * 2, 100),
      ];
      items = [];
      floors.forEach((f, r) => {
        f.style.display = r < rows.length ? "block" : "none";
      });
      let index = 0;
      rows.forEach((row, r) => {
        const floorY = perRow * (r + 1) - 6;
        floors[r].style.top = `${floorY}px`;
        bodies.push(wall(W / 2, floorY + 10, W * 2, 20));
        let x = (W - rowWidth(row) * scale) / 2;
        row.forEach((letter) => {
          const w = letter.width * scale;
          const h = 100 * scale;
          const rest = floorY - h / 2;
          const y = drop ? -h - index * h * 0.45 : rest;
          const options = { restitution: 0.25, friction: 0.8, frictionAir: 0.012, sleepThreshold: 40 };
          const body =
            letter.char === "O"
              ? Bodies.circle(x + w / 2, y, w / 2, options)
              : Bodies.rectangle(x + w / 2, y, w, h, { ...options, chamfer: { radius: 4 * scale } });
          /* Upper-row letters must land on their own shelf, lower-row ones pass behind it. */
          if (drop && r > 0) Body.setPosition(body, { x: x + w / 2, y: floorY - perRow + 26 + h / 2 });
          const el = els[index];
          el.style.width = `${w}px`;
          el.style.height = `${h}px`;
          el.style.visibility = "visible";
          items.push({ el, body, w, h, home: { x: x + w / 2, y: rest } });
          bodies.push(body);
          x += (letter.width + LETTER_GAP) * scale;
          index += 1;
        });
      });
      Composite.add(engine.world, bodies);
      paint();
      if (drop) {
        wake();
        goHome(4200);
      }
    };

    const point = (e) => {
      const r = box.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e) => {
      const item = items.find(({ el }) => el === e.currentTarget);
      if (!item) return;
      e.preventDefault();
      clearTimeout(timer);
      homing = null;
      e.currentTarget.setPointerCapture(e.pointerId);
      items.forEach(({ body }) => Sleeping.set(body, false));
      grab = { body: item.body, ...point(e) };
      wake();
    };
    const onMove = (e) => {
      if (grab) Object.assign(grab, point(e));
    };
    const onUp = () => {
      if (!grab) return;
      grab = null;
      goHome(REST_MS);
    };
    els.forEach((el) => {
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
    });

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    build(!reduced);

    const resize = new ResizeObserver(() => {
      if (Math.abs(box.clientWidth - lastWidth) < 2) return;
      stop();
      build(false);
    });
    resize.observe(box);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    seen.observe(box);

    return () => {
      stop();
      clearTimeout(timer);
      resize.disconnect();
      seen.disconnect();
      els.forEach((el) => {
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
      });
    };
  }, [reduced]);

  return (
    <Box ref={boxRef}>
      <div className="floor" />
      <div className="floor" />
      {BLOCK_LETTERS.map((l, i) => (
        <div className="letter" key={i} aria-hidden>
          <svg viewBox={`0 0 ${l.width} 100`} dangerouslySetInnerHTML={{ __html: l.svg }} />
        </div>
      ))}
    </Box>
  );
}

export default LetterBox;
