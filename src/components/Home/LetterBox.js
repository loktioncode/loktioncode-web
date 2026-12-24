import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import Matter from "matter-js";
import { FiInfo } from "react-icons/fi";
import { BLOCK_LETTERS, LETTER_GAP } from "../../constants/blockLetters";
import { useReducedMotion } from "../../hooks/scroll";
import { whenUncovered } from "../../hooks/pageCover";
import { askForMotion, handheld, motionNeedsYes, onPhoneMotion } from "../../hooks/phoneMotion";

const { Bodies, Body, Composite, Engine, Sleeping } = Matter;
const STEP = 1000 / 60;
const REST_MS = 2200; // how long thrown letters lie around before going home
const HOME_MS = 800;
const TILTED_MS = 6000; // they stay on the low side longer while the phone is tilted
const LEVEL = 0.12; // smaller tilts are just a hand holding a phone
const RELEASE_STEPS = 9; // phones: steps between one letter falling and the next
const FONT_WAIT_MS = 1500;
const STAYS = [0, 2]; // L and X stay, the rest fall on as the visitor scrolls
const LEAVE_AT = 60; // px scrolled
const RETURN_AT = 8;

/** Resolves once the first text has its real font, or after a short wait. */
const pageSettled = () =>
  new Promise((resolve) => {
    setTimeout(resolve, FONT_WAIT_MS);
    /* Fonts are only requested after the first layout. */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => (document.fonts ? document.fonts.ready.then(resolve) : resolve())),
    );
  });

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
    transition: opacity 0.4s;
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

/* An easter egg: on phones the letters move with the hand. The quiet "i" gives it away. */
const Tip = styled.div`
  display: none;
  @media (max-width: 679px) { display: block; }
  position: absolute;
  right: -6px;
  bottom: 14px;
  z-index: 3;
  button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: #b4afbc;
    cursor: pointer;
  }
  .words {
    position: absolute;
    right: 4px;
    bottom: 46px;
    width: 210px;
    margin: 0;
    padding: 10px 14px;
    border-radius: 12px;
    background: ${(p) => p.theme.color.ink};
    color: #fff;
    font-family: ${(p) => p.theme.fam.medium};
    font-size: 14px;
    line-height: 1.35;
    text-align: left;
  }
`;

function TiltTip() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <Tip ref={ref}>
      <button
        type="button"
        aria-label="How to play with the letters"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          askForMotion(); // iPhones only share motion after a tap and a yes
        }}
      >
        <FiInfo size={18} aria-hidden />
      </button>
      <div className="words" role="status" hidden={!open}>
        {open && `Tilt or shake your phone to move the letters.${motionNeedsYes() ? " Choose Allow if it asks." : ""}`}
      </div>
    </Tip>
  );
}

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
    let step = 0;
    let waiting = false;
    let gone = false;
    let stacked = false;
    let away = false; // the letters that do not stay have left the hero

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
      homing.list.forEach(({ body, from, home }) => {
        Body.setPosition(body, {
          x: from.x + (home.x - from.x) * e,
          y: from.y + (home.y - from.y) * e,
        });
        Body.setAngle(body, from.angle * (1 - e));
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngularVelocity(body, 0);
      });
      if (t === 1) {
        homing.list.forEach(({ body }) => Sleeping.set(body, true));
        homing = null;
      }
    };

    /* Lets go of the letters whose turn it is to fall. */
    const releaseLetters = () => {
      items.forEach((item) => {
        if (item.release === step) Composite.add(engine.world, item.body);
      });
      step += 1;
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
        releaseLetters();
        Engine.update(engine, STEP);
      }
      paint();
      items.forEach((item) => {
        if (item.stays || !away || item.body.position.y < box.clientHeight + 200) return;
        item.out = true;
        item.el.style.visibility = "hidden";
        Composite.remove(engine.world, item.body);
      });
      const busy = grab || items.some(({ body, out }) => !out && !body.isSleeping);
      frame = visible && busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (engine && !frame && visible && !waiting) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const goHome = (delay) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (grab) return;
        glideHome(items.filter((item) => item.stays || !away));
      }, delay);
    };
    const glideHome = (list) => {
      homing = {
        start: 0,
        list: list.map(({ body, home, pair }) => ({
          body,
          home: away ? pair : home,
          from: {
            x: body.position.x,
            y: body.position.y,
            /* shortest way back to upright */
            angle: Math.atan2(Math.sin(body.angle), Math.cos(body.angle)),
          },
        })),
      };
      wake();
    };

    /* Scrolling on: every letter but L and X drops out of the hero. */
    const leave = () => {
      away = true;
      homing = null;
      floors[1].style.opacity = 0;
      items.forEach((item) => {
        if (item.stays) return;
        const { body } = item;
        if (item.release >= step) {
          item.release = -1;
          Composite.add(engine.world, body);
        }
        body.collisionFilter.mask = 0;
        Sleeping.set(body, false);
        Body.setVelocity(body, { x: (Math.random() - 0.5) * 4, y: -Math.random() * 5 });
        Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.16);
      });
      wake();
      goHome(waiting ? 4200 : 500);
    };
    /* Back at the top: L and X make room, and the others fall in again. */
    const comeBack = () => {
      away = false;
      clearTimeout(timer);
      floors[1].style.opacity = 1;
      items.forEach((item) => {
        if (item.stays) return;
        const { body } = item;
        Composite.remove(engine.world, body);
        Sleeping.set(body, false);
        body.collisionFilter.mask = body.collisionFilter.category | 1;
        Body.setPosition(body, { x: item.home.x, y: -box.offsetTop - item.h });
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngle(body, 0);
        Body.setAngularVelocity(body, 0);
        item.release = step + item.turn * RELEASE_STEPS;
        item.out = false;
        item.el.style.visibility = "visible";
      });
      glideHome(items.filter((item) => item.stays));
      goHome(HOME_MS + 4200);
    };
    const onScroll = () => {
      /* Phones have no falls into the sections, so there the name stays whole. */
      if (reduced || window.innerWidth <= 768) return;
      if (!away && window.scrollY > LEAVE_AT) leave();
      else if (away && window.scrollY < RETURN_AT) comeBack();
    };

    let dropNext = !reduced; // the letters fall the first time they can be laid out
    const build = () => {
      if (!box.clientWidth) return;
      const drop = dropNext;
      dropNext = false;
      grab = null;
      homing = null;
      clearTimeout(timer);
      const W = box.clientWidth;
      const H = box.clientHeight;
      lastWidth = W;
      const rows =
        W < 640 ? [BLOCK_LETTERS.slice(0, 6), BLOCK_LETTERS.slice(6)] : [BLOCK_LETTERS];
      stacked = rows.length > 1;
      away = false;
      floors[1].style.opacity = 1;
      const perRow = H / rows.length;
      const scale = Math.min(W / rowWidth(rows[0]), (perRow - 40) / 100);
      /* The blocks in the sections below are these same letters, so they share this size. */
      document.documentElement.style.setProperty("--pit-block", `${100 * scale}px`);

      engine = Engine.create({ enableSleeping: true });
      engine.gravity.y = 1.4;
      const wall = (x, y, w, h) =>
        Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.9 });
      const bodies = [
        wall(-50, 0, 100, H * 30),
        wall(W + 50, 0, 100, H * 30),
        wall(W / 2, -H * 12, W * 2, 100),
      ];
      items = [];
      floors.forEach((f, r) => {
        f.style.display = r < rows.length ? "block" : "none";
      });
      step = 0;
      let index = 0;
      rows.forEach((row, r) => {
        /* Each row only meets its own shelf, so the lower row can fall past the upper one. */
        const own = 2 << r;
        const floorY = perRow * (r + 1) - 6;
        floors[r].style.top = `${floorY}px`;
        const shelf = wall(W / 2, floorY + 10, W * 2, 20);
        shelf.collisionFilter.mask = own;
        bodies.push(shelf);
        let x = (W - rowWidth(row) * scale) / 2;
        /* Where L and X stand once they are on their own. */
        let pairX = stacked ? (W - rowWidth(STAYS.map((n) => BLOCK_LETTERS[n])) * scale) / 2 : x;
        row.forEach((letter) => {
          const w = letter.width * scale;
          const h = 100 * scale;
          const rest = floorY - h / 2;
          /* All start above the hero. Stacked rows fall one by one, lower row first. */
          const high = -box.offsetTop - h - (stacked ? 0 : index * h * 0.45);
          const y = drop ? high : rest;
          const lower = stacked ? rows[1].length : 0;
          const turn = r === 0 ? lower + index : index - rows[0].length;
          const release = drop && stacked ? turn * RELEASE_STEPS : 0;
          const options = {
            restitution: 0.25,
            friction: 0.8,
            frictionAir: 0.012,
            sleepThreshold: 40,
            collisionFilter: { category: own, mask: own | 1 },
          };
          const body =
            letter.char === "O"
              ? Bodies.circle(x + w / 2, y, w / 2, options)
              : Bodies.rectangle(x + w / 2, y, w, h, { ...options, chamfer: { radius: 4 * scale } });
          const el = els[index];
          el.style.width = `${w}px`;
          el.style.height = `${h}px`;
          el.style.visibility = "visible";
          const stays = STAYS.includes(index);
          const pair = { x: pairX + w / 2, y: rest };
          if (stays) pairX += (letter.width + LETTER_GAP) * scale;
          items.push({ el, body, w, h, release, turn, stays, pair, home: { x: x + w / 2, y: rest } });
          x += (letter.width + LETTER_GAP) * scale;
          index += 1;
        });
      });
      Composite.add(engine.world, bodies);
      paint();
      if (drop) {
        waiting = true;
        const settled = stacked ? pageSettled() : Promise.resolve();
        settled.then(whenUncovered).then(() => {
          if (gone) return;
          waiting = false;
          wake();
          goHome(4200);
        });
      } else {
        waiting = false;
        wake();
      }
      onScroll();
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
      items.forEach(({ body, out }) => !out && Sleeping.set(body, false));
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
      el.addEventListener("click", askForMotion);
    });
    window.addEventListener("scroll", onScroll, { passive: true });

    /* Phones: the letters slide and jump with the hand, then go home. */
    const stopMotion = onPhoneMotion(({ gravity, shake }) => {
      if (!stacked || reduced || waiting || !visible || grab) return;
      if (gravity) {
        const x = Math.abs(gravity.x) < LEVEL ? 0 : gravity.x * 3;
        if (Math.abs(x - engine.gravity.x) < 0.25) return;
        engine.gravity.x = x;
      }
      const letters = items.filter((item) => !item.out && item.release < step);
      if (!letters.length) return;
      homing = null;
      letters.forEach(({ body }) => {
        Sleeping.set(body, false);
        /* Tilted, they slide freely; standing, they grip the shelf. */
        body.friction = engine.gravity.x ? 0.02 : 0.8;
        if (gravity && engine.gravity.x) {
          /* A little hop, so a full row can tumble towards the low side. */
          Body.setVelocity(body, { x: engine.gravity.x * 2.5, y: -2 - Math.random() * 4 });
          Body.setAngularVelocity(body, engine.gravity.x * 0.03);
        }
        if (!shake) return;
        const push = (v, a) => Math.max(-14, Math.min(14, v + a * (0.2 + Math.random() * 0.25)));
        Body.setVelocity(body, { x: push(body.velocity.x, shake.x), y: push(body.velocity.y, shake.y) });
      });
      wake();
      goHome(engine.gravity.x ? TILTED_MS : REST_MS);
    });

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    build();

    const resize = new ResizeObserver(() => {
      if (Math.abs(box.clientWidth - lastWidth) < 2) return;
      stop();
      build();
    });
    resize.observe(box);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    seen.observe(box);

    return () => {
      gone = true;
      stop();
      clearTimeout(timer);
      stopMotion();
      window.removeEventListener("scroll", onScroll);
      resize.disconnect();
      seen.disconnect();
      els.forEach((el) => {
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        el.removeEventListener("click", askForMotion);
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
      {!reduced && handheld() && <TiltTip />}
    </Box>
  );
}

export default LetterBox;
