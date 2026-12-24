/* Tilting and shaking a phone, shared by every group of blocks. */
const listeners = new Set();
const SHAKE = 7; // m/s², well above walking with the phone in hand
let beta = 90;
let asked = false;
let heard = false; // this phone is already sharing its tilt

/* Computers have nothing to shake: there, scrolling does it all. */
const handheld = () => window.matchMedia("(pointer: coarse)").matches;

const send = (event) => listeners.forEach((listener) => listener(event));
const rad = (deg) => (deg * Math.PI) / 180;

const onTilt = (e) => {
  if (e.beta === null || e.gamma === null) return;
  beta = e.beta;
  heard = true;
  send({
    /* Which way is down, on the screen. Never weightless, even flat on a table. */
    gravity: {
      x: Math.cos(rad(e.beta)) * Math.sin(rad(e.gamma)),
      y: Math.max(0.35, Math.sin(rad(e.beta))),
    },
  });
};

/* Phones without a gyroscope only report their acceleration with gravity mixed in.
   The slow part of it is gravity, the quick part is the hand. (iPhones all have one.) */
let slow = null;
const withoutGyroscope = (g) => {
  if (!g || g.x === null) return null;
  slow = slow
    ? { x: slow.x + (g.x - slow.x) * 0.1, y: slow.y + (g.y - slow.y) * 0.1 }
    : { x: g.x, y: g.y };
  if (!heard) {
    const part = (v) => Math.max(-1, Math.min(1, v / 9.8));
    send({ gravity: { x: part(-slow.x), y: Math.max(0.35, part(slow.y)) } });
  }
  return { x: g.x - slow.x, y: g.y - slow.y };
};

const onMove = (e) => {
  const own = e.acceleration;
  const a = own && own.x !== null ? own : withoutGyroscope(e.accelerationIncludingGravity);
  if (!a || Math.hypot(a.x, a.y) < SHAKE) return;
  /* iPhones report these axes the other way round from other phones. */
  const up = e.accelerationIncludingGravity?.y || 0;
  const sign = up * Math.sin(rad(beta)) < 0 ? -1 : 1;
  send({ shake: { x: a.x * sign, y: -a.y * sign } });
};

const start = () => {
  window.addEventListener("deviceorientation", onTilt);
  window.addEventListener("devicemotion", onMove);
};
const stop = () => {
  window.removeEventListener("deviceorientation", onTilt);
  window.removeEventListener("devicemotion", onMove);
};

/** Calls listener({ gravity }) or listener({ shake }). Returns a function that stops it. */
export function onPhoneMotion(listener) {
  if (!handheld()) return () => {};
  if (!listeners.size) start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) stop();
  };
}

/** True on iPhones and iPads, in every browser: they share motion only after a yes. */
export const motionNeedsYes = () =>
  handheld() && typeof window.DeviceOrientationEvent?.requestPermission === "function";

/** iPhones stay silent until the visitor agrees. Call from a tap; asks once per visit. */
export function askForMotion() {
  const ask = window.DeviceOrientationEvent?.requestPermission;
  if (asked || heard || !handheld() || typeof ask !== "function") return;
  asked = true;
  window.dispatchEvent(new Event("motion-asked"));
  ask
    .call(window.DeviceOrientationEvent)
    .then((answer) => {
      if (answer !== "granted" || !listeners.size) return;
      stop();
      start();
    })
    .catch(() => {});
}
