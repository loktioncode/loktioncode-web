import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import Matter from "matter-js";
import { BLOCK_LETTERS } from "../../constants/blockLetters";
import { useReducedMotion } from "../../hooks/scroll";
import { askForMotion, onPhoneMotion } from "../../hooks/phoneMotion";

const { Bodies, Body, Composite, Engine, Query, Sleeping } = Matter;
const STEP = 1000 / 60;
const GRAVITY = 1.2;
const HEADER = 72;
const MOVE_ON = 0.3; // the group leaves once its floor is this far up the screen
const RETURN_AT = 8; // back at the top of the page, everything starts over

/** Wide screens only: on phones the whole name stays in the hero. */
export const PIT_MEDIA = "@media (min-width: 769px)";
/** Clear space a section leaves at its floor, so blocks never lie behind its words. */
export const PIT_ROOM = "calc(var(--pit-block) + 20px)"; // block height: see theme/GlobalStyle.js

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
    height: ${PIT_ROOM};
  }
  .letter {
    position: absolute;
    left: 0;
    top: 0;
    width: calc(var(--pit-block) * var(--w));
    height: var(--pit-block);
    cursor: pointer;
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

/* What the blocks bump into: lines of text, and whole boxes such as buttons and pictures. */
const TEXT = "h2, h3, p, li, .name, .kind";
const BOXES = ".more, .section-name, svg:not(.shapes)";
const SOLID = 2; // collision category of those things
const ALL = -1;

/** The section's solid things that lie inside the pit, in the pit's own coordinates. */
const findSolids = (pit, bottom) => {
  const home = pit.getBoundingClientRect();
  const rects = [];
  const add = ({ left, right, top, bottom: b }) => rects.push({ left, right, top, bottom: b });
  const outside = (el) => !pit.contains(el);
  const section = pit.parentElement;
  [...section.querySelectorAll(BOXES)].filter(outside).forEach((el) => add(el.getBoundingClientRect()));
  [...section.querySelectorAll(TEXT)].filter(outside).forEach((el) => {
    if (el.matches(BOXES) || el.querySelector(TEXT)) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines = [];
    [...range.getClientRects()].forEach((r) => {
      const line = lines.find((l) => Math.abs(l.top - r.top) < r.height / 2);
      if (!line) lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
      else {
        line.left = Math.min(line.left, r.left);
        line.right = Math.max(line.right, r.right);
      }
    });
    /* Letters fill only the middle of their line. */
    lines.forEach((l) => {
      const trim = (l.bottom - l.top) * 0.18;
      add({ ...l, top: l.top + trim, bottom: l.bottom - trim });
    });
  });
  return rects
    .map((r) => ({
      left: r.left - home.left,
      right: r.right - home.left,
      top: r.top - home.top,
      bottom: r.bottom - home.top,
    }))
    .filter((r) => r.right - r.left > 4 && r.bottom - r.top > 4 && r.bottom <= bottom);
};

const rand = (a, b) => a + Math.random() * (b - a);

/**
 * The letters that left the hero fall into this section as a group when the visitor
 * scrolls to its floor. The first `stay` of them remain; scrolling on, the rest drop out
 * and arrive in the next section.
 * On the way down they bump into the section's words, buttons and pictures, then roll off
 * or tumble on behind them, so they always come to rest on the floor, beside or against things.
 * They answer to taps, sideways drags, and tilting or shaking a phone.
 * `apart` keeps the ones that stay at the two sides, clear of something in the middle.
 */
function BlockPit({ letters, stay, className, apart = false }) {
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
      return { el: els[i], round: char === "O", ratio: width / 100, w: 0, stays: i < stay, body: null, out: true };
    });
    let walls = [];
    let solids = [];
    let size = 0; // height of a block
    let W = 0;
    let H = 0;
    let frame = 0;
    let visible = false;
    let dropped = false;
    let movedOn = false;
    let grab = null;
    let step = 0;
    let lastTime = 0;

    const measure = () => {
      Composite.remove(engine.world, solids);
      solids = findSolids(pit, H - 4).map((r) => {
        const body = Bodies.rectangle((r.left + r.right) / 2, (r.top + r.bottom) / 2, r.right - r.left, r.bottom - r.top, {
          isStatic: true,
          friction: 0.3,
          collisionFilter: { category: SOLID, mask: ALL },
          chamfer: { radius: Math.min(6, (r.bottom - r.top) / 3) },
        });
        /* Which side has room for a block to roll off: -1, 1, or 0 for neither. */
        const right = W - r.right;
        body.wayOff = Math.max(r.left, right) < size + 6 ? 0 : right >= r.left ? 1 : -1;
        return body;
      });
      Composite.add(engine.world, solids);
    };
    /* A block on something above the floor gets a moment there, then goes on down. */
    const passSolids = (item) => {
      const { body } = item;
      const hit = Query.collides(body, solids)[0];
      if (item.passing) {
        if (!hit && body.position.y > item.below) {
          item.passing = false;
          item.held = 0;
          body.collisionFilter.mask = ALL;
        }
        return;
      }
      if (!hit || body.position.y > H - size - 20) {
        item.held = 0;
        return;
      }
      item.held += 1;
      const { wayOff, bounds } = hit.bodyA.isStatic ? hit.bodyA : hit.bodyB;
      if (item.held < (wayOff ? 28 : 5)) return;
      item.passing = true;
      item.below = bounds.max.y; // solid again once it is past this
      body.collisionFilter.mask = ALL & ~SOLID;
      Sleeping.set(body, false);
      if (wayOff) {
        Body.setVelocity(body, { x: wayOff * rand(2, 4), y: -rand(3, 5) });
        Body.setAngularVelocity(body, wayOff * rand(0.04, 0.1));
      }
    };

    const paint = () => {
      items.forEach(({ el, body, w, out }) => {
        if (out) return;
        const { x, y } = body.position;
        el.style.transform = `translate(${x - w / 2}px, ${y - size / 2}px) rotate(${body.angle}rad)`;
      });
    };

    const tick = (time) => {
      const steps = Math.min(3, Math.max(1, Math.round((time - lastTime) / STEP)));
      lastTime = time;
      for (let i = 0; i < steps; i += 1) {
        for (const { body, release, out } of items) {
          if (!out && release === step) Composite.add(engine.world, body);
        }
        step += 1;
        if (grab) Body.setVelocity(grab.body, { x: (grab.x - grab.body.position.x) * 0.3, y: grab.body.velocity.y });
        Engine.update(engine, STEP);
        for (const item of items) {
          if (!item.out && !item.falling && item.release < step) passSolids(item);
        }
      }
      paint();
      items.forEach((item) => {
        if (movedOn && !item.stays && !item.out && item.body.position.y > H + size) leave(item);
      });
      const busy = grab || items.some(({ body, out }) => !out && !body.isSleeping);
      frame = visible && busy ? requestAnimationFrame(tick) : 0;
    };
    const leave = (item) => {
      item.out = true;
      item.el.style.visibility = "hidden";
      if (item.body) Composite.remove(engine.world, item.body);
    };
    const run = () => {
      if (frame || !visible || !dropped) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const wakeAll = () => {
      items.forEach(({ body, out }) => !out && Sleeping.set(body, false));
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
      const grown = h - H;
      W = w;
      H = h;
      if (dropped && els[0].clientHeight !== size) {
        /* Phone to desktop size, or back: the group falls again at its new size. */
        startOver();
        drop();
      } else if (dropped) {
        measure();
        items.forEach(({ body, out }) => {
          if (out) return;
          Body.setPosition(body, {
            x: Math.min(w - size / 2, body.position.x),
            y: body.position.y + grown,
          });
        });
        paint();
        wakeAll();
      }
    };

    const drop = () => {
      if (dropped) return;
      if (!W) fence();
      if (!W) return;
      dropped = true;
      step = 0;
      size = els[0].clientHeight;
      measure();
      /* Coming from below, the group has already gone by: only those that stay are here. */
      movedOn = floorIsHigh();
      const group = items.filter((item) => item.stays || !movedOn);
      /* From just above what is on screen. */
      const top = Math.max(0, HEADER - pit.getBoundingClientRect().top) - size;
      const lane = W / group.length;
      const lanes = group.map((_, i) => i).sort(() => Math.random() - 0.5);
      group.forEach((item, i) => {
        const side = apart && item.stays;
        const inside = (v) => Math.min(W - size / 2, Math.max(size / 2, v));
        const x = inside(side ? (i % 2) * W : (lanes[i] + rand(0.25, 0.75)) * lane);
        const options = {
          restitution: 0.35,
          friction: 0.6,
          frictionAir: 0.012,
          sleepThreshold: 40,
          angle: side ? 0 : rand(-0.7, 0.7),
        };
        item.release = i * 6;
        item.w = item.ratio * size;
        item.out = false;
        item.passing = false;
        item.falling = false;
        item.held = 0;
        item.body = item.round
          ? Bodies.circle(x, top, item.w / 2, options)
          : Bodies.rectangle(x, top, item.w, size, { ...options, chamfer: { radius: size * 0.04 } });
        if (!side) Body.setAngularVelocity(item.body, rand(-0.06, 0.06));
        item.el.style.visibility = "visible";
      });
      paint();
      run();
    };

    const floorIsHigh = () =>
      pit.getBoundingClientRect().bottom < window.innerHeight * MOVE_ON;
    /* Scrolling on: the floor lets go of all but the ones that stay. */
    const moveOn = () => {
      movedOn = true;
      items.forEach((item, i) => {
        const { body, out, stays } = item;
        if (out) return;
        if (item.release >= step) {
          item.release = -1;
          Composite.add(engine.world, body);
        }
        Sleeping.set(body, false);
        if (stays) {
          Body.setVelocity(body, { x: apart ? (i % 2 ? 5 : -5) : rand(-1.5, 1.5), y: -3 });
          return;
        }
        item.falling = true;
        body.collisionFilter.mask = 0;
        Body.setVelocity(body, { x: rand(-2, 2), y: -rand(1, 5) });
        Body.setAngularVelocity(body, rand(-0.08, 0.08));
      });
      run();
    };
    const startOver = () => {
      dropped = false;
      movedOn = false;
      grab = null;
      items.forEach(leave);
    };
    const onScroll = () => {
      if (!dropped) return;
      if (window.scrollY < RETURN_AT) startOver();
      else if (!movedOn && floorIsHigh()) moveOn();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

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
        items.forEach(({ body, out }) => {
          if (out) return;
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
    /* The group falls once its floor is on screen. */
    const landing = new IntersectionObserver(([entry]) => entry.isIntersecting && drop(), {
      threshold: 0.5,
    });
    landing.observe(pit.querySelector(".floor"));

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(refit);
      stopMotion();
      window.removeEventListener("scroll", onScroll);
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
  }, [key, reduced, apart, stay]);

  if (reduced) return null;
  return (
    <Pit ref={ref} className={className} aria-hidden>
      <div className="floor" />
      {letters.map((n) => {
        const l = BLOCK_LETTERS[n];
        return (
          <div className="letter" key={n} style={{ "--w": l.width / 100 }}>
            <svg viewBox={`0 0 ${l.width} 100`} dangerouslySetInnerHTML={{ __html: l.svg }} />
          </div>
        );
      })}
    </Pit>
  );
}

export default BlockPit;
