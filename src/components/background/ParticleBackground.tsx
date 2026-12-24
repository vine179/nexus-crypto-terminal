"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Ambient WebGL background for the NEXUS terminal.
 *
 * Scene: particle field + proximity constellation lines + undulating wire wave
 * + floating geometric solids. Colours are read from CSS custom properties so
 * the scene follows the active accent / light-dark theme without shader edits.
 *
 * Quality: DPR is capped at 2x. An FPS monitor steps down line density,
 * particle count, wave mesh and resolution when the frame rate falls below
 * 30fps. Rendering pauses on hidden tabs and freezes under reduced motion.
 */

export interface BackgroundConfig {
  intensity?: number;
  interactive?: boolean;
  maxParticleCount?: number;
}

const FALLBACK_COLORS = ["#00f0ff", "#ff2ee6", "#5b6cff"];

function readCssColor(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const value = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function readBackgroundColor() {
  if (typeof window === "undefined") return new THREE.Color("#06070f");
  const parsed = window.getComputedStyle(document.body).backgroundColor;
  try {
    return new THREE.Color(parsed || "#06070f");
  } catch {
    return new THREE.Color("#06070f");
  }
}

function readPalette(): THREE.Color[] {
  return FALLBACK_COLORS.map((fallback, index) => {
    const value = readCssColor(`--glow-${index + 1}`, fallback);
    try {
      return new THREE.Color(value);
    } catch {
      return new THREE.Color(fallback);
    }
  });
}

function makeSpriteTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.22, "rgba(255,255,255,0.92)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0.32)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function ParticleBackground({
  intensity = 0.9,
  interactive = true,
  maxParticleCount = 1200,
}: BackgroundConfig) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
    } catch {
      // WebGL unavailable — the CSS gradient backdrop still renders.
      return;
    }

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reduceQuery.matches;
    let disposed = false;
    let rafId: number | null = null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 140);
    camera.position.set(0, 1.8, 13.5);

    const palette = readPalette();
    const fog = new THREE.Fog(readBackgroundColor(), 11, 38);
    scene.fog = fog;

    const width = () => window.innerWidth;
    const height = () => window.innerHeight;
    const deviceDpr = Math.min(window.devicePixelRatio || 1, 2);
    const lowPower =
      (typeof navigator !== "undefined" && (navigator.hardwareConcurrency ?? 8) <= 4) ||
      (typeof navigator !== "undefined" &&
        "connection" in navigator &&
        Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData));

    const quality = {
      level: lowPower ? 1 : 0,
      dpr: deviceDpr,
    };

    // -----------------------------------------------------------------------
    // Particle field
    // -----------------------------------------------------------------------
    const particleCount = Math.max(320, Math.min(maxParticleCount, window.innerWidth < 768 ? 520 : 1150));
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleGeometry = new THREE.BufferGeometry();
    const spriteTexture = makeSpriteTexture();

    for (let i = 0; i < particleCount; i += 1) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 42;
      particlePositions[i * 3 + 1] = (Math.random() - 0.42) * 24;
      particlePositions[i * 3 + 2] = -28 + Math.random() * 34;
    }
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute("color", new THREE.BufferAttribute(particleColors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.19,
      map: spriteTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.9 * intensity,
      depthWrite: false,
      sizeAttenuation: true,
      blending: THREE.NormalBlending,
      fog: true,
    });

    const particleField = new THREE.Points(particleGeometry, particleMaterial);
    particleField.frustumCulled = false;
    scene.add(particleField);

    const paintParticles = () => {
      const white = new THREE.Color("#ffffff");
      const color = new THREE.Color();
      for (let i = 0; i < particleCount; i += 1) {
        const base = palette[i % palette.length].clone();
        base.lerp(white, i % 7 === 0 ? 0.55 : 0.18);
        const shade = 0.55 + ((i * 47) % 100) / 100 * 0.55;
        color.copy(base).multiplyScalar(shade);
        particleColors[i * 3] = color.r;
        particleColors[i * 3 + 1] = color.g;
        particleColors[i * 3 + 2] = color.b;
      }
      (particleGeometry.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
    };
    paintParticles();

    // -----------------------------------------------------------------------
    // Proximity constellation lines
    // -----------------------------------------------------------------------
    const nodeCount = window.innerWidth < 768 ? 38 : 62;
    const maxSegments = nodeCount * 14;
    const nodeBase = new Float32Array(nodeCount * 3);
    const nodePhase = new Float32Array(nodeCount);
    const nodeCurrent = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i += 1) {
      nodeBase[i * 3] = (Math.random() - 0.5) * 21;
      nodeBase[i * 3 + 1] = (Math.random() - 0.5) * 12;
      nodeBase[i * 3 + 2] = -10 + Math.random() * 13;
      nodePhase[i] = Math.random() * Math.PI * 2;
    }
    const linePositions = new Float32Array(maxSegments * 2 * 3);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute("position", new THREE.BufferAttribute(linePositions, 3).setUsage(THREE.DynamicDrawUsage));
    const lineMaterial = new THREE.LineBasicMaterial({
      color: palette[0],
      transparent: true,
      opacity: 0.2 * intensity,
      depthWrite: false,
      blending: THREE.NormalBlending,
      fog: true,
    });
    const constellation = new THREE.LineSegments(lineGeometry, lineMaterial);
    constellation.frustumCulled = false;
    scene.add(constellation);

    const updateConstellation = (time: number, pointerX: number, pointerY: number) => {
      for (let i = 0; i < nodeCount; i += 1) {
        const phase = nodePhase[i];
        nodeCurrent[i * 3] = nodeBase[i * 3] + Math.sin(time * 0.22 + phase) * 0.7 + pointerX * 0.7;
        nodeCurrent[i * 3 + 1] = nodeBase[i * 3 + 1] + Math.cos(time * 0.19 + phase) * 0.45 + pointerY * 0.45;
        nodeCurrent[i * 3 + 2] = nodeBase[i * 3 + 2] + Math.sin(time * 0.16 + phase * 1.3) * 0.5;
      }
      const thresholdSq = 3.7 * 3.7;
      let segment = 0;
      let offset = 0;
      outer: for (let i = 0; i < nodeCount; i += 1) {
        const ax = nodeCurrent[i * 3];
        const ay = nodeCurrent[i * 3 + 1];
        const az = nodeCurrent[i * 3 + 2];
        for (let j = i + 1; j < nodeCount; j += 1) {
          const dx = ax - nodeCurrent[j * 3];
          const dy = ay - nodeCurrent[j * 3 + 1];
          const dz = az - nodeCurrent[j * 3 + 2];
          if (dx * dx + dy * dy + dz * dz < thresholdSq) {
            linePositions[offset] = ax;
            linePositions[offset + 1] = ay;
            linePositions[offset + 2] = az;
            linePositions[offset + 3] = nodeCurrent[j * 3];
            linePositions[offset + 4] = nodeCurrent[j * 3 + 1];
            linePositions[offset + 5] = nodeCurrent[j * 3 + 2];
            offset += 6;
            segment += 1;
            if (segment >= maxSegments) break outer;
          }
        }
      }
      lineGeometry.setDrawRange(0, segment * 2);
      (lineGeometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    };

    // -----------------------------------------------------------------------
    // Undulating wave mesh
    // -----------------------------------------------------------------------
    const waveSegments = window.innerWidth < 768 ? 34 : 52;
    const waveGeometry = new THREE.PlaneGeometry(76, 50, waveSegments, waveSegments);
    const waveBaseX = new Float32Array(waveGeometry.attributes.position.count);
    const waveBaseY = new Float32Array(waveGeometry.attributes.position.count);
    for (let i = 0; i < waveGeometry.attributes.position.count; i += 1) {
      waveBaseX[i] = waveGeometry.attributes.position.getX(i);
      waveBaseY[i] = waveGeometry.attributes.position.getY(i);
    }
    const waveMaterial = new THREE.MeshBasicMaterial({
      color: palette[0],
      wireframe: true,
      transparent: true,
      opacity: 0.13 * intensity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const waveMesh = new THREE.Mesh(waveGeometry, waveMaterial);
    waveMesh.rotation.x = -Math.PI / 2;
    waveMesh.position.set(0, -6.1, -13);
    waveMesh.frustumCulled = false;
    scene.add(waveMesh);

    const updateWave = (time: number, pointerX: number, pointerY: number, scroll: number) => {
      const attribute = waveGeometry.attributes.position as THREE.BufferAttribute;
      const amplitude = 0.78 + scroll * 0.55;
      for (let i = 0; i < attribute.count; i += 1) {
        const x = waveBaseX[i];
        const y = waveBaseY[i];
        const height =
          Math.sin(x * 0.16 + time * 0.62 + pointerX * 0.7) * 0.62 * amplitude +
          Math.cos(y * 0.22 + time * 0.48 + pointerY * 0.45) * 0.44 * amplitude +
          Math.sin((x + y) * 0.1 + time * 0.34) * 0.32 * amplitude;
        attribute.setZ(i, height);
      }
      attribute.needsUpdate = true;
    };

    // -----------------------------------------------------------------------
    // Floating geometric solids
    // -----------------------------------------------------------------------
    const shapesGroup = new THREE.Group();
    shapesGroup.position.set(0, 0.8, -4);
    scene.add(shapesGroup);
    const shapeMaterials: THREE.MeshBasicMaterial[] = [];
    const shapeGeometries: THREE.BufferGeometry[] = [];
    const shapes: { mesh: THREE.Mesh; speed: THREE.Vector3; phase: number; baseY: number }[] = [];
    const shapeDefs: {
      geometry: THREE.BufferGeometry;
      position: [number, number, number];
      scale: number;
      colorIndex: number;
      opacity: number;
    }[] = [
      { geometry: new THREE.IcosahedronGeometry(1.15, 0), position: [-8.6, 4.6, -3], scale: 1.05, colorIndex: 0, opacity: 0.34 },
      { geometry: new THREE.OctahedronGeometry(1, 0), position: [9.2, 5.4, -4], scale: 1.1, colorIndex: 1, opacity: 0.32 },
      { geometry: new THREE.TorusKnotGeometry(0.62, 0.17, 72, 8), position: [8.4, -3.4, -2], scale: 1.15, colorIndex: 2, opacity: 0.3 },
      { geometry: new THREE.DodecahedronGeometry(0.95, 0), position: [-9.4, -3.6, -3], scale: 1, colorIndex: 1, opacity: 0.28 },
      { geometry: new THREE.IcosahedronGeometry(0.85, 0), position: [-1.8, 7.4, -7], scale: 1, colorIndex: 0, opacity: 0.22 },
      { geometry: new THREE.TetrahedronGeometry(0.9, 0), position: [3.6, -5.6, -3], scale: 1, colorIndex: 0, opacity: 0.26 },
    ];
    shapeDefs.forEach((definition, index) => {
      const material = new THREE.MeshBasicMaterial({
        color: palette[definition.colorIndex],
        wireframe: true,
        transparent: true,
        opacity: definition.opacity * intensity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      });
      const mesh = new THREE.Mesh(definition.geometry, material);
      mesh.position.set(...definition.position);
      mesh.scale.setScalar(definition.scale);
      shapesGroup.add(mesh);
      shapeMaterials.push(material);
      shapeGeometries.push(definition.geometry);
      shapes.push({
        mesh,
        speed: new THREE.Vector3(0.08 + index * 0.015, 0.12 - index * 0.01, 0.05),
        phase: index * 1.7,
        baseY: definition.position[1],
      });
    });

    // -----------------------------------------------------------------------
    // Interaction state
    // -----------------------------------------------------------------------
    const pointerTarget = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let lastTouchAt = 0;

    const handlePointerMove = (event: PointerEvent) => {
      if (!interactive) return;
      if (event.pointerType === "touch") {
        lastTouchAt = Date.now();
        pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointerTarget.y = -((event.clientY / window.innerHeight) * 2 - 1);
      } else {
        pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointerTarget.y = -((event.clientY / window.innerHeight) * 2 - 1);
      }
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!interactive || event.touches.length === 0) return;
      lastTouchAt = Date.now();
      const touch = event.touches[0];
      pointerTarget.x = (touch.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = -((touch.clientY / window.innerHeight) * 2 - 1);
    };

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (!interactive || Date.now() - lastTouchAt < 1200) return;
      if (event.gamma === null || event.beta === null) return;
      pointerTarget.x = THREE.MathUtils.clamp(event.gamma / 32, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp((event.beta - 48) / 32, -1, 1);
    };

    const handleScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      scrollTarget = THREE.MathUtils.clamp(window.scrollY / max, 0, 1);
    };

    // -----------------------------------------------------------------------
    // Theme, resize, quality and lifecycle
    // -----------------------------------------------------------------------
    const applyTheme = () => {
      const next = readPalette();
      palette[0].copy(next[0]);
      palette[1].copy(next[1]);
      palette[2].copy(next[2]);
      fog.color.copy(readBackgroundColor());
      lineMaterial.color.copy(palette[0]);
      waveMaterial.color.copy(palette[0]).lerp(palette[1], 0.25 + scrollCurrent * 0.35);
      shapeDefs.forEach((definition, index) => {
        shapeMaterials[index].color.copy(palette[definition.colorIndex]);
      });
      paintParticles();
      if (reduceMotion) renderStatic();
    };

    const handleResize = () => {
      camera.aspect = width() / Math.max(1, height());
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(quality.dpr);
      renderer.setSize(width(), height(), false);
      if (reduceMotion) renderStatic();
    };

    const updateCamera = (time: number) => {
      pointer.x += (pointerTarget.x - pointer.x) * 0.045;
      pointer.y += (pointerTarget.y - pointer.y) * 0.045;
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.06;
      const driftX = Math.sin(time * 0.11) * 0.35;
      const driftY = Math.cos(time * 0.09) * 0.22;
      camera.position.x = pointer.x * 1.05 + driftX;
      camera.position.y = 1.8 - pointer.y * 0.65 + scrollCurrent * 0.9 + driftY;
      camera.position.z = 13.5 - scrollCurrent * 1.4;
      camera.lookAt(pointer.x * 0.75, -pointer.y * 0.4 - scrollCurrent * 0.5, 0);
    };

    const renderFrame = (time: number) => {
      updateCamera(time);
      particleField.rotation.y = pointer.x * 0.07 + Math.sin(time * 0.06) * 0.035;
      particleField.rotation.x = pointer.y * 0.045;
      shapesGroup.rotation.y = pointer.x * 0.12 + scrollCurrent * 0.2;
      shapesGroup.rotation.x = pointer.y * 0.06;
      shapes.forEach((shape, index) => {
        shape.mesh.rotation.x = time * shape.speed.x + shape.phase;
        shape.mesh.rotation.y = time * shape.speed.y + shape.phase * 0.6;
        shape.mesh.rotation.z = time * shape.speed.z;
        shape.mesh.position.y = shape.baseY + Math.sin(time * 0.45 + shape.phase) * (0.32 + index * 0.03);
      });
      if (quality.level < 2 && waveMesh.visible) updateWave(time, pointer.x, pointer.y, scrollCurrent);
      if (constellation.visible) updateConstellation(time, pointer.x, pointer.y);
      waveMaterial.color.copy(palette[0]).lerp(palette[1], 0.25 + scrollCurrent * 0.35);
      renderer.render(scene, camera);
    };

    const renderStatic = () => {
      camera.position.set(0, 2.1, 13.5);
      camera.lookAt(0, 0, 0);
      updateWave(0, 0, 0, 0);
      updateConstellation(0, 0, 0);
      renderer.render(scene, camera);
    };

    let frames = 0;
    let fpsWindowStart = performance.now();
    let slowWindows = 0;

    const degrade = () => {
      quality.level = Math.min(2, quality.level + 1);
      if (quality.level === 1) {
        quality.dpr = Math.min(deviceDpr, 1);
        particleGeometry.setDrawRange(0, Math.floor(particleCount * 0.55));
        constellation.visible = false;
        waveMaterial.opacity = 0.08 * intensity;
        renderer.setPixelRatio(quality.dpr);
        renderer.setSize(width(), height(), false);
      } else {
        quality.dpr = Math.min(deviceDpr, 0.75);
        particleGeometry.setDrawRange(0, Math.floor(particleCount * 0.3));
        waveMesh.visible = false;
        shapesGroup.visible = false;
        renderer.setPixelRatio(quality.dpr);
        renderer.setSize(width(), height(), false);
      }
    };

    if (lowPower) {
      quality.dpr = Math.min(deviceDpr, 1);
      particleGeometry.setDrawRange(0, Math.floor(particleCount * 0.6));
      constellation.visible = false;
    }

    const tick = (timestamp: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const seconds = timestamp / 1000;
      renderFrame(seconds);

      frames += 1;
      const elapsed = timestamp - fpsWindowStart;
      if (elapsed >= 1200) {
        const fps = (frames * 1000) / elapsed;
        frames = 0;
        fpsWindowStart = timestamp;
        if (fps < 30) {
          slowWindows += 1;
          if (slowWindows >= 2 && quality.level < 2) {
            slowWindows = 0;
            degrade();
          }
        } else {
          slowWindows = 0;
        }
      }
    };

    const start = () => {
      if (disposed || reduceMotion || rafId !== null) return;
      frames = 0;
      fpsWindowStart = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const handleReduceChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      if (reduceMotion) {
        stop();
        renderStatic();
      } else {
        start();
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(document.documentElement);
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    reduceQuery.addEventListener("change", handleReduceChange);

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-accent", "style"],
    });

    handleScroll();
    scrollCurrent = scrollTarget;
    renderer.setPixelRatio(quality.dpr);
    renderer.setSize(width(), height(), false);
    camera.aspect = width() / Math.max(1, height());
    camera.updateProjectionMatrix();

    if (reduceMotion) renderStatic();
    else start();

    return () => {
      disposed = true;
      stop();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("deviceorientation", handleOrientation);
      document.removeEventListener("visibilitychange", handleVisibility);
      reduceQuery.removeEventListener("change", handleReduceChange);

      particleGeometry.dispose();
      particleMaterial.dispose();
      spriteTexture.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      waveGeometry.dispose();
      waveMaterial.dispose();
      shapeMaterials.forEach((material) => material.dispose());
      shapeGeometries.forEach((geometry) => geometry.dispose());
      scene.clear();
      renderer.dispose();
    };
  }, [intensity, interactive, maxParticleCount]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      role="presentation"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
