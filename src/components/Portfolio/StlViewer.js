import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  PARTS,
  createStage,
  disposeCase,
  fitDistance,
  loadCase,
  poseCase,
  visibleSphere,
} from "../../three/cameraCase";

const CHOICES = [{ id: "all", label: "All parts" }, ...PARTS.filter((p) => p.label)];

const Frame = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  .stage {
    position: relative;
    flex: 1;
    min-height: 340px;
    cursor: grab;
    &:active { cursor: grabbing; }
    &:focus-visible { outline: 3px solid #b45309; outline-offset: -3px; }
  }
  canvas {
    position: absolute;
    inset: 0;
    display: block;
  }
  .poster {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    mix-blend-mode: multiply;
  }
  .status {
    position: absolute;
    left: 16px;
    top: 14px;
    font-family: ${(p) => p.theme.fam.semibold};
    font-size: 14px;
    color: #4b5563;
    pointer-events: none;
  }
  .controls {
    padding: 14px 16px 16px;
    background: #fff;
    border-top: 1px solid rgba(15, 17, 20, 0.08);
  }
  label {
    display: flex;
    align-items: center;
    gap: 12px;
    font-family: ${(p) => p.theme.fam.semibold};
    font-size: 14px;
    color: #131417;
    white-space: nowrap;
  }
  input {
    flex: 1;
    min-width: 0;
    height: 28px;
    accent-color: #b45309;
  }
  .parts {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 10px;
  }
  button {
    font-family: ${(p) => p.theme.fam.semibold};
    font-size: 13px;
    line-height: 1;
    padding: 9px 12px;
    border-radius: 99px;
    border: 1px solid rgba(15, 17, 20, 0.18);
    background: #fff;
    color: #131417;
    cursor: pointer;
    &[aria-pressed="true"] {
      background: #131417;
      border-color: #131417;
      color: #fff;
    }
  }
`;

function StlViewer() {
  const stageRef = useRef(null);
  const apiRef = useRef(null);
  const [status, setStatus] = useState("loading");
  const [spread, setSpread] = useState(0);
  const [part, setPart] = useState("all");

  useEffect(() => {
    const stage = stageRef.current;
    let stage3d;
    try {
      stage3d = createStage(stage);
    } catch (e) {
      setStatus("error");
      return undefined;
    }
    const { renderer, scene, camera } = stage3d;
    let model = null;
    let disposed = false;
    let frame = 0;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false; // keep page scrolling free
    renderer.domElement.style.touchAction = "pan-y";

    const draw = () => {
      frame = 0;
      renderer.render(scene, camera);
    };
    const requestDraw = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(draw);
    };
    controls.addEventListener("change", requestDraw);

    /* Keep the current viewing angle, but back off until everything fits. */
    const fit = () => {
      if (!model) return;
      const sphere = visibleSphere(model);
      const dir = camera.position.clone().sub(controls.target);
      dir.setLength(fitDistance(camera, sphere.radius) * 0.95);
      controls.target.copy(sphere.center);
      camera.position.copy(sphere.center).add(dir);
      controls.update();
      requestDraw();
    };
    camera.position.set(75, 45, 100);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = stage;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      fit();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(stage);

    const update = (amount, selected) => {
      poseCase(model, amount, selected);
      fit();
    };

    const rotate = (theta, phi) => {
      const s = new THREE.Spherical().setFromVector3(
        camera.position.clone().sub(controls.target)
      );
      s.theta += theta;
      s.phi += phi;
      s.makeSafe();
      camera.position.setFromSpherical(s).add(controls.target);
      controls.update();
      requestDraw();
    };

    loadCase()
      .then((loaded) => {
        if (disposed) {
          disposeCase(loaded);
          return;
        }
        model = loaded;
        scene.add(model);
        apiRef.current = { update, rotate };
        setStatus("ready");
      })
      .catch(() => !disposed && setStatus("error"));

    return () => {
      disposed = true;
      apiRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      if (model) disposeCase(model);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (status === "ready") apiRef.current?.update(spread / 100, part);
  }, [status, spread, part]);

  const onKeyDown = (e) => {
    const step = 0.15;
    const turn = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[e.key];
    if (!turn) return;
    e.preventDefault();
    apiRef.current?.rotate(...turn);
  };

  return (
    <Frame>
      <div
        className="stage"
        ref={stageRef}
        tabIndex={0}
        role="application"
        aria-label="3D model of the dual camera case. Drag or use the arrow keys to rotate."
        onKeyDown={onKeyDown}
      >
        {status !== "ready" && (
          <img className="poster" src="/images/proj-camera-case.png" alt="Assembled dual camera case" />
        )}
        <span className="status" role="status">
          {status === "loading" && "Loading 3D model…"}
          {status === "ready" && "Drag to rotate"}
          {status === "error" && "3D view isn't available right now"}
        </span>
      </div>
      {status !== "error" && (
        <div className="controls">
          <label>
            Pull apart
            <input
              type="range"
              min="0"
              max="100"
              value={spread}
              disabled={part !== "all"}
              onChange={(e) => setSpread(Number(e.target.value))}
            />
          </label>
          <div className="parts" role="group" aria-label="Show part">
            {CHOICES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={part === c.id}
                onClick={() => setPart(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </Frame>
  );
}

export default StlViewer;
