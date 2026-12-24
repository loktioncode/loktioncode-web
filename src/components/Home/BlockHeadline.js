import React, { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import styled from "styled-components";
import { useReducedMotion } from "../../hooks/scroll";

const PALETTE = ["#ff6b6b", "#4ecdc4", "#ffd23f", "#ff9f1c", "#9b8fd9", "#d9468f"];
const PAD = { x: 60, top: 60, bottom: 160 }; // canvas space around the text
const LOOSEN_MS = 450; // a piece cracks away from its letter, then drops
const BUILD_AT = 3800; // a short beat after the old line has crumbled
const BUILD_MS = 1400;
const STAGGER = 2700;
const END_MS = BUILD_AT + STAGGER + BUILD_MS;

const Heading = styled.h1`
  position: relative;
  display: grid;
  .line {
    grid-area: 1 / 1;
    align-self: center;
    visibility: hidden;
    &.on {
      visibility: visible;
    }
  }
  canvas {
    position: absolute;
    left: -${PAD.x}px;
    top: -${PAD.top}px;
    pointer-events: none;
    z-index: 2;
  }
`;

/* Falling pieces cross the whole screen: over the page, under the header and contact bar. */
const Dust = styled.canvas`
  position: fixed;
  left: 0;
  top: 0;
  z-index: 96;
  pointer-events: none;
`;

/**
 * How far something has fallen and drifted after t ms, in air: it picks up speed until
 * the air holds it at its own top speed (px per ms). Light things have a low one.
 */
const fallen = (t, top, ease) => top * (t - ease * (1 - Math.exp(-t / ease)));
const drifted = (t, speed, ease) => speed * ease * (1 - Math.exp(-t / ease));

/** Draws a laid-out line of text onto a new canvas, in the same place. */
function paintText(line, origin, width, height, ratio) {
  const canvas = document.createElement("canvas");
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d", { willReadFrequently: ratio === 1 });
  ctx.scale(ratio, ratio);
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const style = getComputedStyle(node.parentElement);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fillStyle = style.color;
    if ("letterSpacing" in ctx) ctx.letterSpacing = style.letterSpacing;
    const ascent = Math.round(ctx.measureText("H").fontBoundingBoxAscent);
    for (const word of node.data.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const r = range.getBoundingClientRect();
      ctx.fillText(word[0], r.left - origin.x, r.top - origin.y + ascent);
    }
  }
  return canvas;
}

/**
 * Cuts a line of text into square cells: [{ x, y, solid }].
 * Cells that only hold a sliver of a letter are not solid: they get no block.
 */
function toBlocks(line, origin, size, width, height) {
  const text = paintText(line, origin, width, height, 1);
  const { data } = text.getContext("2d").getImageData(0, 0, width, height);
  const blocks = [];
  for (let y = 0; y + size <= height; y += size) {
    for (let x = 0; x + size <= width; x += size) {
      let hits = 0;
      let inked = false;
      for (let dy = 0; dy < size; dy += 1) {
        for (let dx = 0; dx < size; dx += 1) {
          const i = ((y + dy) * width + x + dx) * 4;
          if (data[i + 3] > 0) inked = true;
          if (data[i + 3] > 128) hits += 1;
        }
      }
      if (inked) {
        blocks.push({
          x,
          y,
          solid: hits > size * size * 0.4,
        });
      }
    }
  }
  return blocks;
}

const rand = (a, b) => a + Math.random() * (b - a);
const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

/**
 * Breaks painted text into jagged pieces that fit together exactly.
 * Each piece carries its own part of the letters, stored in one sprite sheet.
 */
function toShards(text, size, width, height, ratio) {
  const cols = Math.ceil(width / size);
  const rows = Math.ceil(height / size);
  const { data } = text.getContext("2d").getImageData(0, 0, text.width, text.height);
  const corners = [];
  for (let y = 0; y <= rows; y += 1) {
    for (let x = 0; x <= cols; x += 1) {
      corners.push([(x + rand(-0.36, 0.36)) * size, (y + rand(-0.36, 0.36)) * size]);
    }
  }
  const shards = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const left = Math.max(0, Math.floor((x - 0.36) * size * ratio));
      const top = Math.max(0, Math.floor((y - 0.36) * size * ratio));
      const right = Math.min(text.width, Math.ceil((x + 1.36) * size * ratio));
      const bottom = Math.min(text.height, Math.ceil((y + 1.36) * size * ratio));
      let at = -1;
      for (let py = top; py < bottom && at < 0; py += 1) {
        for (let px = left; px < right; px += 1) {
          const i = (py * text.width + px) * 4;
          if (data[i + 3] > 200) {
            at = i;
            break;
          }
        }
      }
      if (at >= 0) {
        const i = y * (cols + 1) + x;
        shards.push({
          x: (x + 0.5) * size,
          y: (y + 0.5) * size,
          color: `rgb(${data[at]},${data[at + 1]},${data[at + 2]})`,
          points: [corners[i], corners[i + 1], corners[i + cols + 2], corners[i + cols + 1]],
        });
      }
    }
  }

  const side = Math.ceil(size * 2 * ratio);
  const across = Math.max(1, Math.floor(2048 / side));
  const sheet = document.createElement("canvas");
  sheet.width = across * side;
  sheet.height = Math.max(1, Math.ceil(shards.length / across)) * side;
  const ctx = sheet.getContext("2d");
  shards.forEach((s, n) => {
    s.sx = (n % across) * side;
    s.sy = Math.floor(n / across) * side;
    ctx.save();
    ctx.translate(s.sx + side / 2 - s.x * ratio, s.sy + side / 2 - s.y * ratio);
    tracePath(ctx, s.points, ratio);
    ctx.clip();
    ctx.drawImage(text, 0, 0);
    ctx.restore();
  });
  return { shards, sheet, side };
}

function tracePath(ctx, points, ratio) {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x * ratio, y * ratio));
  ctx.closePath();
}

/**
 * A headline whose letters crack and crumble, then blocks build the next line.
 * The new line is written in reading order with its real lettering, so it can be
 * read while it is being built.
 */
function BlockHeadline({ lines, active, label }) {
  const reduced = useReducedMotion();
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const dustRef = useRef(null);
  const previous = useRef(active);
  const [shown, setShown] = useState(active);

  useEffect(() => {
    const from = previous.current;
    previous.current = active;
    if (from === active || reduced) {
      setShown(active);
      return undefined;
    }

    let frame = 0;
    let cancelled = false;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dust = dustRef.current;
    const dustCtx = dust.getContext("2d");
    const wipe = () => {
      dust.width = 0;
      dust.height = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const run = () => {
      if (cancelled) return;
      const box = root.getBoundingClientRect();
      const width = Math.ceil(box.width + PAD.x * 2);
      const height = Math.ceil(box.height + PAD.top + PAD.bottom);
      const origin = { x: box.left - PAD.x, y: box.top - PAD.top };
      const size = Math.max(4, Math.round(parseFloat(getComputedStyle(root).fontSize) / 12));
      const els = root.querySelectorAll(".line");
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const smoothFrom = paintText(els[from], origin, width, height, ratio);
      const smoothTo = paintText(els[active], origin, width, height, ratio);

      /* Letters crumble from the bottom up, sweeping left to right. */
      const shardSize = parseFloat(getComputedStyle(root).fontSize) / 5.5;
      const { shards, sheet, side } = toShards(smoothFrom, shardSize, width, height, ratio);
      shards.forEach((s) => {
        s.delay = (s.x / width) * 1350 + (1 - (s.y - PAD.top) / box.height) * 650 + rand(0, 300);
        s.vx = rand(-0.06, 0.06);
        s.top = rand(0.6, 0.85);
        s.spin = rand(-0.002, 0.002);
        s.crackX = rand(-2, 2);
        s.crackY = rand(0, 2.5);
        /* Crumbs that break off with the piece. */
        s.crumbs = [0, 1, 2].map((n) => ({
          x: rand(-0.4, 0.4) * shardSize,
          y: rand(-0.4, 0.4) * shardSize,
          vx: rand(-0.12, 0.12),
          vy: rand(-0.1, 0),
          top: rand(0.34, 0.62),
          sway: rand(2, 9),
          pace: rand(0.0018, 0.004),
          size: rand(0.1, 0.26) * shardSize,
          color: n ? s.color : pick(),
        }));
      });
      /* What is still standing of the old line. Broken pieces are cut out of it. */
      const standing = smoothFrom.getContext("2d");
      standing.setTransform(1, 0, 0, 1, 0, 0);
      standing.globalCompositeOperation = "destination-out";
      standing.lineWidth = 1.5;

      /* The new line is written row by row, left to right. */
      const target = els[active].getBoundingClientRect();
      const rows = Math.max(
        1,
        Math.round(target.height / parseFloat(getComputedStyle(els[active]).lineHeight)),
      );
      const order = (b) => {
        const y = (b.y + size / 2 + origin.y - target.top) / target.height;
        const row = Math.min(rows - 1, Math.max(0, Math.floor(y * rows)));
        const x = Math.min(1, Math.max(0, (b.x - PAD.x) / box.width));
        return (row + x) / rows;
      };
      const rising = toBlocks(els[active], origin, size, width, height).map((b) => ({
        ...b,
        tint: pick(),
        delay: BUILD_AT + (order(b) * 0.92 + rand(0, 0.08)) * STAGGER,
        fromX: rand(-30, 30),
        fromY: rand(50, 130),
        spin: rand(-2, 2),
      }));

      const cell = (b) => {
        const x = Math.round(b.x * ratio);
        const y = Math.round(b.y * ratio);
        return [x, y, Math.round((b.x + size) * ratio) - x, Math.round((b.y + size) * ratio) - y];
      };

      const block = (x, y, angle, scale, color, alpha) => {
        const half = size / 2;
        ctx.setTransform(ratio, 0, 0, ratio, (x + half) * ratio, (y + half) * ratio);
        ctx.rotate(angle);
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.fillRect(-half, -half, size, size);
      };

      /* A piece moves with the page until it breaks off; then it falls down the screen. */
      const screenW = window.innerWidth;
      const screenH = window.innerHeight + 120; // phone browser bars may slide away
      const scrolled = window.scrollY;
      /* Covers the whole screen, so on wide ones it is drawn at a lower resolution. */
      const dustRatio = screenW < 992 ? Math.min(ratio, 1.5) : 1;
      const shardSide = (side * dustRatio) / ratio;
      dust.width = screenW * dustRatio;
      dust.height = screenH * dustRatio;
      dust.style.width = `${screenW}px`;
      dust.style.height = `${screenH}px`;

      /** Draws what is still in the air. Returns false once everything is off the screen. */
      const drawDust = (now) => {
        dustCtx.setTransform(1, 0, 0, 1, 0, 0);
        dustCtx.clearRect(0, 0, dust.width, dust.height);
        const left = origin.x;
        const pageTop = origin.y + scrolled - window.scrollY;
        let falling = false;
        shards.forEach((s) => {
          if (s.gone) return;
          falling = true;
          const age = now - s.delay;
          if (age < 0) return;
          const crack = Math.min(1, age / LOOSEN_MS);
          const t = Math.max(0, age - LOOSEN_MS);
          if (t && s.from === undefined) s.from = pageTop;
          const top = t ? s.from : pageTop;
          /* Broke off out of sight, above the screen: nothing to see. */
          if (t && top + s.y < -shardSize) {
            s.gone = true;
            return;
          }
          let inAir = false;
          const y = top + s.y + s.crackY * crack + fallen(t, s.top, 1800);
          if (y < screenH + shardSize) {
            inAir = true;
            const x = left + s.x + s.crackX * crack + drifted(t, s.vx, 1800);
            dustCtx.setTransform(1, 0, 0, 1, x * dustRatio, y * dustRatio);
            dustCtx.rotate(s.spin * (crack * 60 + t));
            dustCtx.drawImage(sheet, s.sx, s.sy, side, side, -shardSide / 2, -shardSide / 2, shardSide, shardSide);
          }
          s.crumbs.forEach((c) => {
            const cy = top + s.y + c.y + drifted(t, c.vy, 500) + fallen(t, c.top, 1100);
            if (cy > screenH) return;
            inAir = true;
            if (!t) return;
            const sway = c.sway * Math.sin(t * c.pace) * Math.min(1, t / 900);
            dustCtx.setTransform(dustRatio, 0, 0, dustRatio, 0, 0);
            dustCtx.fillStyle = c.color;
            dustCtx.fillRect(left + s.x + c.x + drifted(t, c.vx, 900) + sway, cy, c.size, c.size);
          });
          s.gone = !inAir;
        });
        return falling;
      };

      let start = 0;
      let built = false;
      const draw = (time) => {
        if (!start) start = time;
        const now = time - start;
        const falling = drawDust(now);
        if (built) {
          /* The new line stands; only the last dust is still on its way down. */
          if (falling) frame = requestAnimationFrame(draw);
          else wipe();
          return;
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
        shards.forEach((s) => {
          if (s.broken || now < s.delay) return;
          s.broken = true;
          tracePath(standing, s.points, ratio);
          standing.fill();
          standing.stroke();
        });
        if (now < BUILD_AT) ctx.drawImage(smoothFrom, 0, 0);
        rising.forEach((b) => {
          const t = (now - b.delay) / BUILD_MS;
          if (t <= 0) return;
          const p = Math.min(1, t);
          const left = (1 - p) ** 3;
          /* The block fades off the real letter once it is in place. */
          const landed = Math.min(1, Math.max(0, (p - 0.5) / 0.49));
          if (landed) {
            const c = cell(b);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = Math.min(1, landed * 2);
            ctx.drawImage(smoothTo, ...c, ...c);
          }
          if (!b.solid || landed === 1) return;
          block(
            b.x + b.fromX * left,
            b.y + b.fromY * left,
            b.spin * left,
            1 + left * 0.5,
            b.tint,
            Math.min(1, p * 5) * (1 - landed),
          );
        });
        if (now < END_MS) {
          frame = requestAnimationFrame(draw);
        } else {
          /* Real text first, then clear, so no empty frame flashes between. */
          flushSync(() => setShown(active));
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          built = true;
          frame = requestAnimationFrame(draw);
        }
      };
      draw(performance.now());
      setShown(-1);
    };

    /* Never cut up a line while its font is still on the way. */
    if (document.fonts) document.fonts.ready.then(run);
    else run();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      wipe();
    };
  }, [active, reduced]);

  return (
    <Heading ref={rootRef} aria-label={label}>
      {lines.map((line, i) => (
        <span key={i} className={i === shown ? "line on" : "line"} aria-hidden>
          {line}
        </span>
      ))}
      <canvas ref={canvasRef} aria-hidden />
      {createPortal(<Dust ref={dustRef} aria-hidden />, document.body)}
    </Heading>
  );
}

export default BlockHeadline;
