import { useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SceneTheme = 'dark' | 'light';

interface SceneProps {
  theme: SceneTheme;
  reducedMotion: boolean;
}

type Palette = {
  metal: string;
  glass: string;
  line: string;
  accent: string;
  particle: string;
  lineOpacity: number;
  particleOpacity: number;
};

const PALETTES: Record<SceneTheme, Palette> = {
  dark: {
    metal: '#6f747f',
    glass: '#2b2e35',
    line: '#3f434d',
    accent: '#7a5cff',
    particle: '#6a6f7c',
    lineOpacity: 0.55,
    particleOpacity: 0.4,
  },
  light: {
    metal: '#b9bcbf',
    glass: '#dfe0dd',
    line: '#8b909b',
    accent: '#5a3ce0',
    particle: '#7d828d',
    lineOpacity: 0.5,
    particleOpacity: 0.3,
  },
};

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

/**
 * The monolith.
 *
 * A brushed-metal prism cut by three glass fins, an emissive signal line and
 * a thin orbital lattice. One composition, built once. Scroll dollies the
 * camera and rotates the body; the pointer tilts it. The palette is retargeted
 * in place on theme change instead of rebuilding geometry.
 */
export default function Scene({ theme, reducedMotion }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const applyPaletteRef = useRef<((next: SceneTheme) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    if (!host) return;

    let palette = PALETTES[theme];

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envMap;
    room.dispose();
    pmrem.dispose();

    const rig = new THREE.Group();
    scene.add(rig);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(value: T): T => {
      disposables.push(value);
      return value;
    };

    const metal = track(
      new THREE.MeshPhysicalMaterial({
        color: palette.metal,
        metalness: 0.96,
        roughness: 0.26,
        clearcoat: 0.5,
        clearcoatRoughness: 0.25,
        envMapIntensity: 1.1,
      }),
    );
    const glass = track(
      new THREE.MeshPhysicalMaterial({
        color: palette.glass,
        metalness: 0.65,
        roughness: 0.12,
        transparent: true,
        opacity: 0.72,
        clearcoat: 1,
        envMapIntensity: 1.4,
      }),
    );
    const lineMaterial = track(
      new THREE.LineBasicMaterial({
        color: palette.line,
        transparent: true,
        opacity: palette.lineOpacity,
      }),
    );
    const accent = track(
      new THREE.MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.95 }),
    );
    const particleMaterial = track(
      new THREE.PointsMaterial({
        color: palette.particle,
        size: 0.022,
        transparent: true,
        opacity: palette.particleOpacity,
        sizeAttenuation: true,
        depthWrite: false,
      }),
    );

    // Body: a tall prism, slightly turned so two faces catch different light.
    const body = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 3.05, 0.62)), metal);
    body.rotation.y = -0.42;
    rig.add(body);

    // Glass fins cut through the prism at irregular heights. They spread as
    // the hero scrolls away - the body comes apart before it leaves the stage.
    const finGeometry = track(new THREE.BoxGeometry(2.45, 0.03, 1.25));
    const fins: THREE.Mesh[] = [];
    const finBase = [-0.92, 0.28, 1.18];
    finBase.forEach((y, index) => {
      const fin = new THREE.Mesh(finGeometry, glass);
      fin.position.set(index % 2 === 0 ? 0.08 : -0.1, y, 0);
      fin.rotation.y = -0.42 + (index - 1) * 0.09;
      rig.add(fin);
      fins.push(fin);
    });

    // One emissive signal line down the front edge.
    const signal = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 2.55, 0.012)), accent);
    signal.position.set(0.49, 0.2, 0.33);
    signal.rotation.y = -0.42;
    rig.add(signal);

    // Orbital lattice: three traces, one accent.
    const traces: THREE.Line[] = [];
    const traceCount = 3;
    for (let index = 0; index < traceCount; index += 1) {
      const radius = 2.1 + index * 0.52;
      const points: THREE.Vector3[] = [];
      const segments = 160;
      for (let step = 0; step <= segments; step += 1) {
        const angle = (step / segments) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
      }
      const geometry = track(new THREE.BufferGeometry().setFromPoints(points));
      const trace = new THREE.Line(geometry, lineMaterial);
      trace.rotation.x = Math.PI / 2.35 + index * 0.16;
      trace.rotation.y = index * 0.34;
      rig.add(trace);
      traces.push(trace);
    }

    const accentArc = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.62, 0.006, 4, 180, Math.PI * 0.62)),
      accent,
    );
    accentArc.rotation.x = Math.PI / 2.35 + 0.16;
    accentArc.rotation.z = 0.6;
    rig.add(accentArc);

    // A sparse dust field flattened into the orbital plane.
    const particleCount = 260;
    const positions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      const radius = 2.4 + Math.random() * 3.8;
      const theta = Math.random() * Math.PI * 2;
      positions[index * 3] = Math.cos(theta) * radius;
      positions[index * 3 + 1] = (Math.random() - 0.5) * 1.1;
      positions[index * 3 + 2] = Math.sin(theta) * radius * 0.5;
    }
    const particleGeometry = track(new THREE.BufferGeometry());
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    rig.add(particles);

    const key = new THREE.DirectionalLight(0xffffff, 2.6);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xbfc6ff, 1.6);
    rim.position.set(-5, -2, -4);
    scene.add(rim);
    const cold = new THREE.PointLight(0x7a5cff, 12, 14, 2);
    cold.position.set(-2.5, 1.5, 2.5);
    scene.add(cold);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    const targets = {
      metal: new THREE.Color(palette.metal),
      glass: new THREE.Color(palette.glass),
      line: new THREE.Color(palette.line),
      accent: new THREE.Color(palette.accent),
      particle: new THREE.Color(palette.particle),
      lineOpacity: palette.lineOpacity,
      particleOpacity: palette.particleOpacity,
    };

    let frame = 0;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollProgress = 0;
    let baseX = 0;
    let narrow = false;
    let contactTop = Number.MAX_SAFE_INTEGER;
    let stageAlpha = 0;

    const resize = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      narrow = width < 760;
      rig.scale.setScalar(narrow ? 0.72 : 1);
      baseX = narrow ? 0 : 2.1;
      rig.position.x = baseX;
    };

    // The scene is a two-act composition: it holds the hero, leaves the stage
    // while the dense editorial sections are read, and returns for the contact.
    // Without this the fixed canvas freezes mid-scroll and sits under body copy.
    const smoothstep = (from: number, to: number, value: number) => {
      const x = Math.min(1, Math.max(0, (value - from) / Math.max(1, to - from)));
      return x * x * (3 - 2 * x);
    };

    const finePointer = window.matchMedia('(pointer: fine)');

    const onPointer = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      pointerTargetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTargetY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const readScroll = () => {
      scrollProgress = Math.min(1.4, window.scrollY / Math.max(1, window.innerHeight));
      contactTop = contactSection?.offsetTop ?? Number.MAX_SAFE_INTEGER;
    };

    const renderStill = () => {
      rig.rotation.set(0.05, -0.42, 0);
      rig.position.y = 0;
      camera.position.set(0, 0, 10.4);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    const applyPalette = (next: SceneTheme) => {
      palette = PALETTES[next];
      targets.metal.set(palette.metal);
      targets.glass.set(palette.glass);
      targets.line.set(palette.line);
      targets.accent.set(palette.accent);
      targets.particle.set(palette.particle);
      targets.lineOpacity = palette.lineOpacity;
      targets.particleOpacity = palette.particleOpacity;

      if (!reducedMotion) return;

      metal.color.set(palette.metal);
      glass.color.set(palette.glass);
      lineMaterial.color.set(palette.line);
      accent.color.set(palette.accent);
      particleMaterial.color.set(palette.particle);
      lineMaterial.opacity = palette.lineOpacity;
      particleMaterial.opacity = palette.particleOpacity;
      renderStill();
    };

    applyPaletteRef.current = applyPalette;

    const contactSection = document.getElementById('contact');

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (document.hidden) return;

      const viewport = window.innerHeight;
      const scrollY = window.scrollY;
      const scroll = Math.min(1, scrollProgress);

      // Act one: hero. Fades as the manifesto takes over.
      const heroAlpha = 1 - smoothstep(viewport * 0.25, viewport * 0.82, scrollY);
      // Act two: contact. Arrives once the section is a third of a screen away.
      const contactRise = smoothstep(contactTop - viewport * 0.8, contactTop - viewport * 0.1, scrollY);
      const contactAlpha = contactRise * (narrow ? 0.3 : 0.5);
      const targetAlpha = Math.max(heroAlpha, contactAlpha);

      stageAlpha += (targetAlpha - stageAlpha) * (targetAlpha < stageAlpha ? 0.24 : 0.12);
      if (targetAlpha < 0.004 && stageAlpha < 0.02) {
        if (canvas.style.opacity !== '0') canvas.style.opacity = '0';
        return;
      }
      canvas.style.opacity = Math.max(0, Math.min(1, stageAlpha)).toFixed(3);

      const time = performance.now() / 1000;
      pointerX += (pointerTargetX - pointerX) * 0.05;
      pointerY += (pointerTargetY - pointerY) * 0.05;

      const ease = 0.07;
      metal.color.lerp(targets.metal, ease);
      glass.color.lerp(targets.glass, ease);
      lineMaterial.color.lerp(targets.line, ease);
      accent.color.lerp(targets.accent, ease);
      particleMaterial.color.lerp(targets.particle, ease);
      lineMaterial.opacity = lerp(lineMaterial.opacity, targets.lineOpacity, ease);
      particleMaterial.opacity = lerp(particleMaterial.opacity, targets.particleOpacity, ease);

      // On contact the body lifts back up and settles smaller, clear of the
      // link column.
      const dock = contactRise;
      rig.rotation.y = -0.42 + scroll * 0.85 + pointerX * 0.18 + time * 0.035;
      rig.rotation.x = 0.05 + pointerY * 0.08 - dock * 0.06;
      rig.position.y = lerp(-scroll * 2.4, 0.35, dock);
      rig.position.x = baseX + pointerX * 0.14;

      traces.forEach((trace, index) => {
        trace.rotation.z = time * (0.03 + index * 0.01) * (index % 2 === 0 ? 1 : -1);
      });
      accentArc.rotation.z = 0.6 + time * 0.05;

      fins.forEach((fin, index) => {
        fin.position.y = finBase[index] + scroll * (index - 1) * 0.62;
        fin.rotation.y = -0.42 + (index - 1) * 0.09 + scroll * (index - 1) * 0.14;
      });

      particles.rotation.y = -time * 0.02;

      camera.position.z = lerp(10.4 + scroll * 2.6, 12.1, dock);
      camera.position.x = pointerX * 0.28;
      camera.position.y = -pointerY * 0.18;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    resize();
    readScroll();
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', resize);

    let updateStill: (() => void) | null = null;

    if (reducedMotion) {
      // A single frame, but the stage still leaves and returns around the copy.
      updateStill = () => {
        const viewport = window.innerHeight;
        const scrollY = window.scrollY;
        const heroAlpha = 1 - smoothstep(viewport * 0.25, viewport * 0.82, scrollY);
        const contactRise = smoothstep(
          contactTop - viewport * 0.8,
          contactTop - viewport * 0.1,
          scrollY,
        );
        canvas.style.opacity = Math.max(heroAlpha, contactRise * (narrow ? 0.3 : 0.5)).toFixed(3);
      };
      updateStill();
      renderStill();
      window.addEventListener('scroll', updateStill, { passive: true });
    } else {
      tick();
    }

    return () => {
      applyPaletteRef.current = null;
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('resize', renderStill);
      if (updateStill) window.removeEventListener('scroll', updateStill);
      scene.environment = null;
      envMap.dispose();
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    };
  }, [reducedMotion]);

  useLayoutEffect(() => {
    applyPaletteRef.current?.(theme);
  }, [theme]);

  return <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />;
}
