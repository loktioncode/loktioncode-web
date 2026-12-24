import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import Matter from "matter-js";
import { BLOCK_LETTERS } from "../../constants/blockLetters";
import { useReducedMotion } from "../../hooks/scroll";
import { askForMotion, onPhoneMotion } from "../../hooks/phoneMotion";

const { Bodies, Body, Composite, Engine, Sleeping } = Matter;
const STEP = 1000 / 60;
const SIZE = 60; // height of a block
const GRAVITY = 1.2;
const HEADER = 72;

/** Clear space a section leaves at its floor, so blocks never lie behind its words. */
export const PIT_ROOM = SIZE + 20;
export const PIT_MEDIA = "@media (max-width: 679px)";

/* Behind the section's content. The section needs position: relative and z-index: 0. */
const Pit = styled.div`
  display: none;
  ${PIT_MEDIA} { display: block; }
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  .floor {
    position: absolute;
    bottom: 0;
    width: 100%;
    height: ${PIT_ROOM}px;
  }
  .letter {
    position: absolute;
    left: 0;
    top: 0;
    height: ${SIZE}px;
    /* Swiping up or down on a block still scrolls the page. */
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
    visibility: hidden;
    will-change: transform;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
`;

const rand = (a, b) => a + Math.random() * (b - a);

/**
 * Some letters of the name, dropped as a group when the visitor scrolls to their floor.
 * They answer to taps, sideways drags, and tilting or shaking the phone.
 * `apart` lands them at the two sides, clear of something in the middle.
 */
function BlockPit({ letters, className, apart = false }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const key = letters.join();

  useEffect(() => {
    const pit = ref.current;
    if (!pit) return undefined;
    const els = [...pit.querySelectorAll(".letter")];
    const engine = Engine.create({ enableSleeping: true });
    engine.gravity.y = GRAVITY;
    const items = key.split(",").map((n, i) => {
      const { char, width } = BLOCK_LETTERS[n];
      return { el: els[i], round: char === "O", w: (width * SIZE) / 100, body: null };
    });
    let walls = [];
    let W = 0;
    let H = 0;
    let frame = 0;
    let visible = false;
    let dropped = false;
    let grab = null;
    let step = 0;
    let lastTime = 0;

    const paint = () => {
      items.forEach(({ el, body, w }) => {
        if (!body) return;
        const { x, y } = body.position;
        el.style.transform = `translate(${x - w / 2}px, ${y - SIZE / 2}px) rotate(${body.angle}rad)`;
      });
    };

    const tick = (time) => {
      const steps = Math.min(3, Math.max(1, Math.round((time - lastTime) / STEP)));
      lastTime = time;
      for (let i = 0; i < steps; i += 1) {
        for (const { body, release } of items) {
          if (release === step) Composite.add(engine.world, body);
        }
        step += 1;
        if (grab) Body.setVelocity(grab.body, { x: (grab.x - grab.body.position.x) * 0.3, y: grab.body.velocity.y });
        Engine.update(engine, STEP);
      }
      paint();
      const busy = grab || items.some(({ body }) => !body.isSleeping);
      frame = visible && busy ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (frame || !visible || !dropped) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const wakeAll = () => {
      items.forEach(({ body }) => Sleeping.set(body, false));
      run();
    };

    /* Walls and floor follow the section when its size changes, and so do the blocks. */
    const fence = () => {
      const w = pit.clientWidth;
      const h = pit.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      const wall = (x, y, ww, hh) => Bodies.rectangle(x, y, ww, hh, { isStatic: true, friction: 0.8 });
      Composite.remove(engine.world, walls);
      walls = [
        wall(-50, 0, 100, h * 4 + 4000),
        wall(w + 50, 0, 100, h * 4 + 4000),
        wall(w / 2, h + 44, w * 3, 100),
      ];
      Composite.add(engine.world, walls);
      if (dropped) {
        items.forEach(({ body }) =>
          Body.setPosition(body, {
            x: Math.min(w - SIZE / 2, body.position.x),
            y: body.position.y + h - H,
          }),
        );
        paint();
        wakeAll();
      }
      W = w;
      H = h;
    };

    const drop = () => {
      if (dropped || !W) return;
      dropped = true;
      /* From just above what is on screen. */
      const top = Math.max(0, HEADER - pit.getBoundingClientRect().top) - SIZE;
      const lane = W / items.length;
      const lanes = items.map((_, i) => i).sort(() => Math.random() - 0.5);
      items.forEach((item, i) => {
        const inside = (v) => Math.min(W - SIZE / 2, Math.max(SIZE / 2, v));
        const x = inside(apart ? (i % 2) * W : (lanes[i] + rand(0.25, 0.75)) * lane);
        const options = {
          restitution: 0.35,
          friction: 0.6,
          frictionAir: 0.012,
          sleepThreshold: 40,
          angle: apart ? 0 : rand(-0.7, 0.7),
        };
        item.release = i * 7;
        item.body = item.round
          ? Bodies.circle(x, top, item.w / 2, options)
          : Bodies.rectangle(x, top, item.w, SIZE, { ...options, chamfer: { radius: 3 } });
        if (!apart) Body.setAngularVelocity(item.body, rand(-0.06, 0.06));
        item.el.style.visibility = "visible";
      });
      paint();
      run();
    };

    const pointAt = (e) => e.clientX - pit.getBoundingClientRect().left;
    const onDown = (e) => {
      const { body } = items[els.indexOf(e.currentTarget)];
      e.currentTarget.setPointerCapture(e.pointerId);
      wakeAll();
      /* A tap makes it hop away from the finger. */
      const away = Math.sign(body.position.x - pointAt(e)) || 1;
      Body.setVelocity(body, { x: away * rand(2, 5), y: -rand(9, 12) });
      Body.setAngularVelocity(body, away * rand(0.05, 0.15));
    };
    const onMove = (e) => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const { body } = items[els.indexOf(e.currentTarget)];
      grab = { body, x: pointAt(e) };
      Sleeping.set(body, false);
      run();
    };
    const onUp = () => {
      grab = null;
    };
    els.forEach((el) => {
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
      el.addEventListener("click", askForMotion);
    });

    const stopMotion = onPhoneMotion(({ gravity, shake }) => {
      if (!dropped) return;
      if (gravity) {
        const next = { x: gravity.x * GRAVITY * 1.4, y: gravity.y * GRAVITY };
        const turned = Math.hypot(next.x - engine.gravity.x, next.y - engine.gravity.y) > 0.1;
        if (!turned) return;
        Object.assign(engine.gravity, next);
        wakeAll();
      } else if (visible) {
        items.forEach(({ body }) => {
          Sleeping.set(body, false);
          const push = (v, a) => Math.max(-16, Math.min(16, v + a * rand(0.25, 0.5)));
          Body.setVelocity(body, { x: push(body.velocity.x, shake.x), y: push(body.velocity.y, shake.y) });
        });
        run();
      }
    });

    fence();
    /* On the next frame: other observers may still be laying the page out. */
    let refit = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(refit);
      refit = requestAnimationFrame(fence);
    });
    resize.observe(pit);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    seen.observe(pit);
    /* The group falls once its floor is on screen, clear of the contact bar. */
    const landing = new IntersectionObserver(([entry]) => entry.isIntersecting && drop(), {
      rootMargin: "0px 0px -100px 0px",
      threshold: 0.5,
    });
    landing.observe(pit.querySelector(".floor"));

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(refit);
      stopMotion();
      resize.disconnect();
      seen.disconnect();
      landing.disconnect();
      els.forEach((el) => {
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        el.removeEventListener("click", askForMotion);
        el.style.visibility = "hidden";
      });
      Engine.clear(engine);
    };
  }, [key, reduced, apart]);

  if (reduced) return null;
  return (
    <Pit ref={ref} className={className} aria-hidden>
      <div className="floor" />
      {letters.map((n) => {
        const l = BLOCK_LETTERS[n];
        return (
          <div className="letter" key={n} style={{ width: (l.width * SIZE) / 100 }}>
            <svg viewBox={`0 0 ${l.width} 100`} dangerouslySetInnerHTML={{ __html: l.svg }} />
          </div>
        );
      })}
    </Pit>
  );
}

export default BlockPit;
