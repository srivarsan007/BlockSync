import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, ZoomIn, ZoomOut, Compass, AlertTriangle } from 'lucide-react';
import { formatMinutes, getSectionName, getSectionShort } from '../data/corridors';
import { Badge, Button } from './ui/Primitives';

const MIN_TIME = 360; // 06:00
const MAX_TIME = 720; // 12:00
const WORLD_WIDTH = 28; // X span in 3D units
const CORRIDOR_Z = { A: -5.2, B: 0, C: 5.2 };

function minuteToX(minute) {
  return ((minute - MIN_TIME) / (MAX_TIME - MIN_TIME)) * WORLD_WIDTH - WORLD_WIDTH / 2;
}

function durationToWidth(mins) {
  return Math.max(0.65, (mins / (MAX_TIME - MIN_TIME)) * WORLD_WIDTH);
}

const DEPT_COLORS = {
  Engineering: 0x0284c7,
  'S&T': 0x16a34a,
  TRD: 0xea580c,
};

export default function CorridorTimeSpace3D({
  tasks = [],
  windows = [],
  schedule = [],
  baselineSchedule = [],
  conflicts = [],
  synergies = [],
  viewMode = 'optimized',
  showBaselineGhost = true,
  selectedTaskId = null,
  onSelectTask,
  onAutoFallback,
  theme = 'light',
}) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const onSelectRef = useRef(onSelectTask);
  const onFallbackRef = useRef(onAutoFallback);

  onSelectRef.current = onSelectTask;
  onFallbackRef.current = onAutoFallback;

  const [hoveredInfo, setHoveredInfo] = useState(null);
  const [fpsDisplay, setFpsDisplay] = useState(60);
  const [qualityLevel, setQualityLevel] = useState('high');
  const [preset, setPreset] = useState('iso');

  const activeSchedule = viewMode === 'optimized' ? schedule : baselineSchedule;

  const applyCameraPreset = (nextPreset) => {
    setPreset(nextPreset);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    if (nextPreset === 'iso') {
      cam.position.set(10.5, 13.5, 17);
    } else if (nextPreset === 'top') {
      cam.position.set(-1.5, 23, 0.01);
    } else if (nextPreset === 'side') {
      cam.position.set(-1.5, 5.5, 22);
    }
    ctrl.target.set(-1.5, 0.5, 0);
    ctrl.update();
  };

  const handleZoom = (factor) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    dir.multiplyScalar(factor);
    if (dir.length() >= 8 && dir.length() <= 45) {
      cam.position.copy(ctrl.target).add(dir);
      ctrl.update();
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: qualityLevel === 'high',
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      onFallbackRef.current?.('WebGL unavailable on this device');
      return undefined;
    }

    const isDark = theme === 'dark';
    const sceneBg = isDark ? 0x0b111a : 0xeef3f9;
    const gridMain = isDark ? 0x263854 : 0xcbd5e1;
    const gridSub = isDark ? 0x162235 : 0xe2e8f0;

    const width = container.clientWidth || 860;
    const height = container.clientHeight || 360;

    renderer.setPixelRatio(qualityLevel === 'high' ? Math.min(window.devicePixelRatio || 1, 2) : 1);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(sceneBg);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 150);
    camera.position.set(10.5, 13.5, 17);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !prefersReducedMotion;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 8;
    controls.maxDistance = 42;
    controls.target.set(-1.5, 0.5, 0);
    controls.update();
    controlsRef.current = controls;

    // Resource tracker for full disposal on unmount / rebuild
    const geometries = [];
    const materials = [];
    const trackGeo = (g) => {
      geometries.push(g);
      return g;
    };
    const trackMat = (m) => {
      materials.push(m);
      return m;
    };

    // Lighting
    const hemi = new THREE.HemisphereLight(isDark ? 0xbad7ff : 0xffffff, isDark ? 0x1e293b : 0xcbd5e1, 1.05);
    scene.add(hemi);
    const dirLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.15 : 1.0);
    dirLight.position.set(12, 22, 14);
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    fillLight.position.set(-14, 10, -10);
    scene.add(fillLight);

    // Base Grid Floor
    const grid = new THREE.GridHelper(34, 34, gridMain, gridSub);
    grid.position.y = -0.02;
    scene.add(grid);

    // Track Corridors (A, B, C): ballast bed, dual steel rails, sleepers
    const sleeperCount = qualityLevel === 'high' ? 32 : 16;
    const bedMat = trackMat(new THREE.MeshStandardMaterial({ color: isDark ? 0x172336 : 0xdbe3ee, roughness: 0.9 }));
    const railMat = trackMat(new THREE.MeshStandardMaterial({ color: isDark ? 0x64748b : 0x475569, metalness: 0.55, roughness: 0.35 }));
    const sleeperMat = trackMat(new THREE.MeshStandardMaterial({ color: isDark ? 0x26354d : 0x94a3b8, roughness: 0.85 }));

    const bedGeo = trackGeo(new THREE.BoxGeometry(WORLD_WIDTH + 2, 0.14, 3.2));
    const railGeo = trackGeo(new THREE.BoxGeometry(WORLD_WIDTH + 2, 0.08, 0.08));
    const sleeperGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.05, 1.8));

    ['A', 'B', 'C'].forEach((sec) => {
      const z = CORRIDOR_Z[sec];
      const bed = new THREE.Mesh(bedGeo, bedMat);
      bed.position.set(0, 0.05, z);
      scene.add(bed);

      [-0.55, 0.55].forEach((offsetZ) => {
        const rail = new THREE.Mesh(railGeo, railMat);
        rail.position.set(0, 0.16, z + offsetZ);
        scene.add(rail);
      });

      for (let i = 0; i < sleeperCount; i++) {
        const sx = -WORLD_WIDTH / 2 + (i / (sleeperCount - 1)) * WORLD_WIDTH;
        const sleeper = new THREE.Mesh(sleeperGeo, sleeperMat);
        sleeper.position.set(sx, 0.13, z);
        scene.add(sleeper);
      }
    });

    // Timetable Maintenance Window Pads
    const winMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: isDark ? 0x38bdf8 : 0x0284c7,
        transparent: true,
        opacity: isDark ? 0.14 : 0.16,
      })
    );
    windows.forEach((w) => {
      const z = CORRIDOR_Z[w.section_id];
      if (z === undefined) return;
      const wSpan = durationToWidth(w.end_time - w.start_time);
      const cx = minuteToX(w.start_time) + wSpan / 2;
      const padGeo = trackGeo(new THREE.BoxGeometry(wSpan, 0.04, 2.8));
      const pad = new THREE.Mesh(padGeo, winMat);
      pad.position.set(cx, 0.14, z);
      scene.add(pad);
    });

    // Map tasks
    const taskMap = {};
    tasks.forEach((t) => {
      taskMap[t.id] = t;
    });

    // Lane Y elevation calculation for bundled tasks
    const bundleIndices = {};
    const bundleCounts = {};
    activeSchedule.forEach((e) => {
      if (e.bundle_group_id) {
        bundleCounts[e.bundle_group_id] = bundleCounts[e.bundle_group_id] || [];
        bundleCounts[e.bundle_group_id].push(e.task_id);
      }
    });
    Object.values(bundleCounts).forEach((arr) => {
      arr.forEach((id, idx) => {
        bundleIndices[id] = idx;
      });
    });

    // Baseline ghost wireframes (when optimized view active & ghost toggle enabled)
    if (viewMode === 'optimized' && showBaselineGhost) {
      const ghostMat = trackMat(
        new THREE.LineBasicMaterial({
          color: isDark ? 0x94a3b8 : 0x64748b,
          transparent: true,
          opacity: 0.45,
        })
      );
      baselineSchedule.forEach((b) => {
        const task = taskMap[b.task_id];
        if (!task) return;
        const z = CORRIDOR_Z[task.section_id];
        if (z === undefined) return;
        const w = durationToWidth(b.end_minute - b.start_minute);
        const cx = minuteToX(b.start_minute) + w / 2;
        const box = trackGeo(new THREE.BoxGeometry(w, 0.42, 1.8));
        const edges = trackGeo(new THREE.EdgesGeometry(box));
        const wire = new THREE.LineSegments(edges, ghostMat);
        wire.position.set(cx, 0.4, z);
        scene.add(wire);
      });
    }

    // Active Task Slabs (interactive pickables)
    const interactiveMeshes = [];
    const entryPositionMap = {};

    activeSchedule.forEach((entry) => {
      const task = taskMap[entry.task_id];
      if (!task) return;
      const z = CORRIDOR_Z[task.section_id];
      if (z === undefined) return;

      const slabW = durationToWidth(entry.end_minute - entry.start_minute);
      const cx = minuteToX(entry.start_minute) + slabW / 2;
      const tier = entry.bundle_group_id ? (bundleIndices[entry.task_id] ?? 0) : 0;
      const slabH = 0.62;
      const cy = 0.52 + tier * 0.85;
      const cz = z;

      const isSelected = selectedTaskId === entry.task_id;
      const baseColor = DEPT_COLORS[task.department] || 0x1e3a63;

      const slabGeo = trackGeo(new THREE.BoxGeometry(slabW, slabH, 1.45));
      const slabMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: 0.38,
          metalness: 0.15,
          emissive: isSelected ? baseColor : 0x000000,
          emissiveIntensity: isSelected ? 0.45 : 0,
        })
      );
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.position.set(cx, cy, cz);
      slab.userData = { task, entry };
      scene.add(slab);
      interactiveMeshes.push(slab);
      entryPositionMap[entry.task_id] = { x: cx, y: cy, z: cz, w: slabW, task, entry };

      // Selection highlight outline
      if (isSelected) {
        const edgeGeo = trackGeo(new THREE.EdgesGeometry(slabGeo));
        const edgeMat = trackMat(new THREE.LineBasicMaterial({ color: 0xffffff }));
        const outline = new THREE.LineSegments(edgeGeo, edgeMat);
        outline.position.copy(slab.position);
        scene.add(outline);
      }
    });

    // Synergy Coupling Bridges (emerald pillars connecting bundled pairs)
    const synergyBridgeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x15803d,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      })
    );
    synergies.forEach((syn) => {
      const a = entryPositionMap[syn.task_id_1];
      const b = entryPositionMap[syn.task_id_2];
      if (!a || !b) return;
      if (!a.entry.bundle_group_id || a.entry.bundle_group_id !== b.entry.bundle_group_id) return;
      const distY = Math.abs(a.y - b.y);
      if (distY < 0.2) return;
      const bridgeGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, distY, 10));
      const bridge = new THREE.Mesh(bridgeGeo, synergyBridgeMat);
      bridge.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, a.z);
      scene.add(bridge);
    });

    // Pulsing 25kV TRD Conflict Isolation Walls
    const conflictBeams = [];
    conflicts.forEach((conf) => {
      const a = entryPositionMap[conf.task_id_1];
      const b = entryPositionMap[conf.task_id_2];
      if (!a || !b) return;
      const midX = (a.x + b.x) / 2;
      const beamGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.85, 2.2));
      const beamMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xef4444,
          emissiveIntensity: 0.65,
          transparent: true,
          opacity: 0.72,
        })
      );
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(midX, 1.0, a.z);
      scene.add(beam);
      conflictBeams.push(beam);
    });

    // Raycasting for hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (ev) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev) => {
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const { task, entry } = hits[0].object.userData;
        renderer.domElement.style.cursor = 'pointer';
        setHoveredInfo({ task, entry });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredInfo(null);
      }
    };

    const onPointerDown = (ev) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev) => {
      const moved = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (moved > 6) return; // Ignore drags
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const { task } = hits[0].object.userData;
        onSelectRef.current?.(task.id);
      }
    };

    const onContextLost = (ev) => {
      ev.preventDefault();
      onFallbackRef.current?.('WebGL context lost');
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Container-aware ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries.length) return;
      const { width: cw, height: ch } = entries[0].contentRect;
      if (cw <= 0 || ch <= 0) return;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch, false);
    });
    resizeObserver.observe(container);

    // Animation loop + FPS watchdog
    let rafId = 0;
    let lastFpsSample = performance.now();
    let frameCount = 0;
    let lowFpsStrikes = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion && conflictBeams.length > 0) {
        const pulse = 0.45 + 0.45 * Math.sin(elapsed * 3.1);
        conflictBeams.forEach((b) => {
          b.material.emissiveIntensity = pulse;
        });
      }

      controls.update();
      renderer.render(scene, camera);

      // Rolling FPS check
      frameCount += 1;
      const now = performance.now();
      const deltaMs = now - lastFpsSample;
      if (deltaMs >= 1500) {
        const fps = Math.round((frameCount * 1000) / deltaMs);
        setFpsDisplay(fps);
        if (fps < 24) {
          lowFpsStrikes += 1;
          if (qualityLevel === 'high') {
            setQualityLevel('balanced');
          } else if (lowFpsStrikes >= 2) {
            onFallbackRef.current?.(`low frame rate (${fps} fps)`);
          }
        } else {
          lowFpsStrikes = 0;
        }
        frameCount = 0;
        lastFpsSample = now;
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [activeSchedule, baselineSchedule, conflicts, qualityLevel, selectedTaskId, showBaselineGhost, synergies, tasks, theme, viewMode, windows]);

  return (
    <div className="space-y-2.5">
      {/* 3D Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 font-semibold bs-text-secondary mr-1">
            <Compass className="w-3.5 h-3.5 text-[var(--bs-accent-eng)]" aria-hidden="true" />
            Camera:
          </span>
          {[
            { id: 'iso', label: 'Isometric' },
            { id: 'top', label: 'Top Plan' },
            { id: 'side', label: 'Elevation' },
          ].map((p) => (
            <Button
              key={p.id}
              variant={preset === p.id ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => applyCameraPreset(p.id)}
            >
              {p.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <Badge tone="neutral" className="font-mono">
            {fpsDisplay} fps · {qualityLevel}
          </Badge>
          <Button variant="secondary" size="sm" onClick={() => handleZoom(0.84)} aria-label="Zoom in 3D scene">
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => handleZoom(1.18)} aria-label="Zoom out 3D scene">
            <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => applyCameraPreset('iso')} aria-label="Reset 3D camera">
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>

      {/* 3D Viewport */}
      <div
        style={{ borderColor: 'var(--bs-border-subtle)', backgroundColor: 'var(--bs-canvas)' }}
        className="relative w-full h-[320px] sm:h-[380px] rounded-xl border overflow-hidden"
      >
        <div
          ref={containerRef}
          className="w-full h-full"
          role="img"
          aria-label="Interactive 3D Railway Corridor Time-Space Matrix showing sections A, B, and C with bundled maintenance blocks and 25kV TRD isolation boundaries"
        />

        {/* Top-left Corridor Axis Legend */}
        <div
          style={{
            backgroundColor: 'var(--bs-surface)',
            borderColor: 'var(--bs-border-subtle)',
            opacity: 0.94,
          }}
          className="absolute top-3 left-3 rounded-lg border px-2.5 py-2 text-[10px] space-y-1 pointer-events-none"
        >
          <div className="font-bold bs-text-primary">Track Corridors (Z-Axis)</div>
          <div className="font-mono bs-text-secondary">Back: Sec A ({getSectionShort('A')})</div>
          <div className="font-mono bs-text-secondary">Mid: Sec B ({getSectionShort('B')})</div>
          <div className="font-mono bs-text-secondary">Front: Sec C ({getSectionShort('C')})</div>
        </div>

        {/* Bottom-left Hover Telemetry Overlay */}
        <div
          style={{
            backgroundColor: 'var(--bs-surface)',
            borderColor: 'var(--bs-border-subtle)',
            opacity: 0.96,
          }}
          className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md rounded-lg border px-3 py-2 text-xs pointer-events-none"
        >
          {hoveredInfo ? (
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold bs-text-primary">{hoveredInfo.task.id}</span>
                <Badge tone={hoveredInfo.task.department}>{hoveredInfo.task.department}</Badge>
                <span className="font-mono text-[11px] bs-text-secondary">
                  {formatMinutes(hoveredInfo.entry.start_minute)}–{formatMinutes(hoveredInfo.entry.end_minute)}
                </span>
                {hoveredInfo.entry.bundle_group_id && (
                  <Badge tone="S&T">{hoveredInfo.entry.bundle_group_id}</Badge>
                )}
              </div>
              <div className="text-[11px] bs-text-muted truncate">
                {getSectionName(hoveredInfo.task.section_id)} · {hoveredInfo.task.description || 'Click slab to inspect CP-SAT rationale'}
              </div>
            </div>
          ) : (
            <div className="text-[11px] bs-text-muted flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[var(--bs-accent-trd)] shrink-0" aria-hidden="true" />
              <span>Drag to orbit · Scroll to zoom · Click slab for proof · Wireframe = Baseline</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
