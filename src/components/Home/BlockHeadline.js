import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useReducedMotion } from "../../hooks/scroll";

const PALETTE = ["#ff6b6b", "#4ecdc4", "#ffd23f", "#ff9f1c", "#9b8fd9", "#d9468f"];
const PAD = { x: 60, top: 60, bottom: 340 }; // canvas space around the text
const FALL_MS = 1900;
const BUILD_AT = 2000; // new blocks start arriving while the last ones still fall
const BUILD_MS = 1300;
const STAGGER = 1400;
const END_MS = BUILD_AT + STAGGER + BUILD_MS;

const Heading = styled.h1`
  position: relative;
  display: grid;
  .line {
    grid-area: 1 / 1;
    align-self: center;
    visibility: hidden;
    &.on { visibility: visible; }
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
    const ascent = ctx.measureText("H").fontBoundingBoxAscent;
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
 * Cuts a line of text into square cells: [{ x, y, color, solid }].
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
      let at = 0;
      for (let dy = 0; dy < size; dy += 1) {
        for (let dx = 0; dx < size; dx += 1) {
          const i = ((y + dy) * width + x + dx) * 4;
          if (data[i + 3] > 0) inked = true;
          if (data[i + 3] > 128) {
            hits += 1;
            at = i;
          }
        }
      }
      if (inked) {
        blocks.push({
          x,
          y,
          color: `rgb(${data[at]},${data[at + 1]},${data[at + 2]})`,
          solid: hits > size * size * 0.4,
        });
      }
    }
  }
  return blocks;
}

const NONE = [];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

/**
 * A headline that crumbles into blocks and is rebuilt as the next line.
 * Lines listed in `pixel` may look blocky at rest; all others keep their real
 * lettering until each piece breaks off, and get it back as each block lands.
 */
function BlockHeadline({ lines, active, label, pixel = NONE }) {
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

    const root = rootRef.current;
    const canvas = canvasRef.current;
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
    const ctx = canvas.getContext("2d");

    /* Lower blocks give way first, sweeping left to right. */
    const falling = toBlocks(els[from], origin, size, width, height).map((b) => ({
      ...b,
      tint: pick(),
      delay: (b.x / width) * 850 + (1 - (b.y - PAD.top) / box.height) * 400 + rand(0, 250),
      vx: rand(-0.05, 0.05),
      vy: rand(-0.07, 0.01),
      spin: rand(-0.0035, 0.0035),
    }));
    /* The new line stacks from the bottom row up. */
    const rising = toBlocks(els[active], origin, size, width, height).map((b) => ({
      ...b,
      tint: pick(),
      delay:
        BUILD_AT +
        ((1 - (b.y - PAD.top) / box.height) * 0.6 + (b.x / width) * 0.25 + rand(0, 0.15)) * STAGGER,
      fromX: rand(-90, 90),
      fromY: rand(140, 300),
      spin: rand(-3, 3),
    }));

    /* Real lettering, uncovered or taken away one cell at a time. */
    const smoothFrom = pixel.includes(from)
      ? null
      : paintText(els[from], origin, width, height, ratio);
    const smoothTo = pixel.includes(active)
      ? null
      : paintText(els[active], origin, width, height, ratio);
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

    let frame = 0;
    let start = 0;
    const draw = (time) => {
      if (!start) start = time;
      const now = time - start;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
      if (smoothFrom) {
        falling.forEach((b) => {
          if (now < b.delay) {
            const c = cell(b);
            ctx.drawImage(smoothFrom, ...c, ...c);
          }
        });
      }
      falling.forEach((b) => {
        const t = Math.max(0, now - b.delay);
        if (!b.solid || t > FALL_MS || (smoothFrom && t === 0)) return;
        const p = t / FALL_MS;
        block(
          b.x + b.vx * t,
          b.y + b.vy * t + 0.00017 * t * t,
          b.spin * t,
          1 + Math.min(p * 3, 0.5),
          p > 0.06 ? b.tint : b.color,
          p < 0.65 ? 1 : 1 - (p - 0.65) / 0.35
        );
      });
      rising.forEach((b) => {
        const t = (now - b.delay) / BUILD_MS;
        if (t <= 0) return;
        const p = Math.min(1, t);
        const left = (1 - p) ** 3;
        /* The block fades off the real letter once it is in place. */
        const landed = smoothTo ? Math.min(1, Math.max(0, (p - 0.7) / 0.29)) : 0;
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
          !smoothTo && p > 0.9 ? b.color : b.tint,
          Math.min(1, p * 5) * (1 - landed)
        );
      });
      if (now < END_MS) {
        frame = requestAnimationFrame(draw);
      } else {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setShown(active);
      }
    };
    setShown(-1);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, reduced, pixel]);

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
