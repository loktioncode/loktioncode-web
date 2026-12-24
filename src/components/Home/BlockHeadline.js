import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import styled from "styled-components";
import { useReducedMotion } from "../../hooks/scroll";

const PALETTE = ["#ff6b6b", "#4ecdc4", "#ffd23f", "#ff9f1c", "#9b8fd9", "#d9468f"];
const PAD = { x: 60, top: 60, bottom: 340 }; // canvas space around the text
const LOOSEN_MS = 450; // a piece cracks away from its letter, then drops
const FALL_MS = 2600;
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
    const wipe = () => {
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
        s.vx = rand(-0.033, 0.033);
        s.vy = rand(-0.033, 0.013);
        s.spin = rand(-0.002, 0.002);
        s.crackX = rand(-2, 2);
        s.crackY = rand(0, 2.5);
        /* Crumbs that break off with the piece. */
        s.crumbs = [0, 1, 2].map((n) => ({
          x: rand(-0.4, 0.4) * shardSize,
          y: rand(-0.4, 0.4) * shardSize,
          vx: rand(-0.073, 0.073),
          vy: rand(-0.08, 0),
          size: rand(0.12, 0.26) * shardSize,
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

      let start = 0;
      const draw = (time) => {
        if (!start) start = time;
        const now = time - start;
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
        shards.forEach((s) => {
          const age = now - s.delay;
          if (!s.broken || age > LOOSEN_MS + FALL_MS) return;
          const crack = Math.min(1, age / LOOSEN_MS);
          const t = Math.max(0, age - LOOSEN_MS);
          const p = t / FALL_MS;
          ctx.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
          const x = s.x + s.crackX * crack + s.vx * t;
          const y = s.y + s.crackY * crack + s.vy * t + 0.000115 * t * t;
          ctx.setTransform(1, 0, 0, 1, x * ratio, y * ratio);
          ctx.rotate(s.spin * (crack * 60 + t));
          ctx.drawImage(sheet, s.sx, s.sy, side, side, -side / 2, -side / 2, side, side);
          if (!t) return;
          s.crumbs.forEach((c) => {
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.fillStyle = c.color;
            ctx.fillRect(
              s.x + c.x + c.vx * t,
              s.y + c.y + c.vy * t + 0.000133 * t * t,
              c.size,
              c.size,
            );
          });
        });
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
          wipe();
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
    </Heading>
  );
}

export default BlockHeadline;
