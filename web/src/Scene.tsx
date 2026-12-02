import { useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

export type SceneTheme = 'dark' | 'light';

interface SceneProps {
  theme: SceneTheme;
  reducedMotion: boolean;
}

type Palette = {
  line: string;
  accent: string;
  core: string;
  satellite: string;
  particle: string;
  lineOpacity: number;
  ringOpacity: number;
  particleOpacity: number;
};

const PALETTES: Record<SceneTheme, Palette> = {
  dark: {
    line: '#4A5164',
    accent: '#8765FF',
    core: '#F3F4F6',
    satellite: '#4EC9A0',
    particle: '#5F687C',
    lineOpacity: 0.7,
    ringOpacity: 0.5,
    particleOpacity: 0.34,
  },
  light: {
    line: '#8F97AC',
    accent: '#5B3BD8',
    core: '#14151A',
    satellite: '#0F8A63',
    particle: '#8A92A6',
    lineOpacity: 0.62,
    ringOpacity: 0.48,
    particleOpacity: 0.26,
  },
};

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

/**
 * One orbital composition behind the hero.
 *
 * Four thin rings, a single accent arc, a small core and one green satellite.
 * Deliberately restrained: the rings are the graphic, not decoration around it.
 * The scene is built once; a theme switch retargets the palette instead of
 * rebuilding geometry. Rendering pauses when the hero leaves the viewport.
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    const rig = new THREE.Group();
    scene.add(rig);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(value: T): T => {
      disposables.push(value);
      return value;
    };

    const lineMaterial = track(
      new THREE.LineBasicMaterial({
        color: palette.line,
        transparent: true,
        opacity: palette.lineOpacity,
      }),
    );
    const ringMaterial = track(
      new THREE.MeshBasicMaterial({
        color: palette.line,
        transparent: true,
        opacity: palette.ringOpacity,
      }),
    );
    const accentMaterial = track(
      new THREE.MeshBasicMaterial({
        color: palette.accent,
        transparent: true,
        opacity: 0.95,
      }),
    );
    const coreMaterial = track(
      new THREE.LineBasicMaterial({
        color: palette.core,
        transparent: true,
        opacity: 0.75,
      }),
    );
    const satelliteMaterial = track(
      new THREE.MeshBasicMaterial({
        color: palette.satellite,
        transparent: true,
        opacity: 1,
      }),
    );
    const particleMaterial = track(
      new THREE.PointsMaterial({
        color: palette.particle,
        size: 0.028,
        transparent: true,
        opacity: palette.particleOpacity,
        sizeAttenuation: true,
        depthWrite: false,
      }),
    );

    // Concentric rings keep the composition legible at any size.
    const ringRadii = [2.05, 2.72, 3.4, 4.15];
    const rings: THREE.Mesh[] = [];
    ringRadii.forEach((radius, index) => {
      const geometry = track(new THREE.TorusGeometry(radius, 0.0045, 4, 220));
      const ring = new THREE.Mesh(geometry, ringMaterial);
      ring.rotation.x = Math.PI / 2 + (index % 2 === 0 ? 0.2 : -0.14);
      ring.rotation.y = index * 0.16;
      rig.add(ring);
      rings.push(ring);
    });

    // One accent arc, offset so it reads as motion rather than a full circle.
    const arc = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.72, 0.011, 6, 160, Math.PI * 0.72)),
      accentMaterial,
    );
    arc.rotation.x = Math.PI / 2 + 0.2;
    arc.rotation.z = 0.45;
    rig.add(arc);

    // Core: a wireframe octahedron around a solid seed.
    const core = new THREE.LineSegments(
      track(new THREE.WireframeGeometry(track(new THREE.OctahedronGeometry(0.42, 0)))),
      coreMaterial,
    );
    rig.add(core);

    const seed = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.1, 0)), accentMaterial);
    rig.add(seed);

    // Satellite on the accent ring. Its position is recomputed each tick.
    const satellite = new THREE.Mesh(track(new THREE.SphereGeometry(0.075, 16, 16)), satelliteMaterial);
    rig.add(satellite);

    // A sparse field, flattened into a disc so it does not read as a ball.
    const particleCount = 420;
    const positions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      const radius = 2.2 + Math.random() * 4.6;
      const theta = Math.random() * Math.PI * 2;
      positions[index * 3] = Math.cos(theta) * radius;
      positions[index * 3 + 1] = (Math.random() - 0.5) * 1.6;
      positions[index * 3 + 2] = Math.sin(theta) * radius;
    }
    const particleGeometry = track(new THREE.BufferGeometry());
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    rig.add(particles);

    const targets = {
      line: new THREE.Color(palette.line),
      accent: new THREE.Color(palette.accent),
      core: new THREE.Color(palette.core),
      satellite: new THREE.Color(palette.satellite),
      particle: new THREE.Color(palette.particle),
      lineOpacity: palette.lineOpacity,
      ringOpacity: palette.ringOpacity,
      particleOpacity: palette.particleOpacity,
    };
    const eased = {
      lineOpacity: palette.lineOpacity,
      ringOpacity: palette.ringOpacity,
      particleOpacity: palette.particleOpacity,
    };

    let frame = 0;
    let visible = true;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollOffset = 0;

    const resize = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const narrow = width < 640;
      rig.scale.setScalar(narrow ? 0.82 : 1);
    };

    const onPointer = (event: PointerEvent) => {
      pointerTargetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTargetY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onScroll = () => {
      scrollOffset = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };

    const renderStill = () => {
      rig.rotation.set(0.18, 0.35, 0);
      camera.position.set(0, 0, 9);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    /**
     * Theme changes retarget the palette; the tick eases toward it. In static
     * mode there is no tick, so the values are applied immediately.
     */
    const applyPalette = (next: SceneTheme) => {
      palette = PALETTES[next];
      targets.line.set(palette.line);
      targets.accent.set(palette.accent);
      targets.core.set(palette.core);
      targets.satellite.set(palette.satellite);
      targets.particle.set(palette.particle);
      targets.lineOpacity = palette.lineOpacity;
      targets.ringOpacity = palette.ringOpacity;
      targets.particleOpacity = palette.particleOpacity;

      if (!reducedMotion) return;

      lineMaterial.color.set(palette.line);
      ringMaterial.color.set(palette.line);
      accentMaterial.color.set(palette.accent);
      coreMaterial.color.set(palette.core);
      satelliteMaterial.color.set(palette.satellite);
      particleMaterial.color.set(palette.particle);
      lineMaterial.opacity = palette.lineOpacity;
      ringMaterial.opacity = palette.ringOpacity;
      particleMaterial.opacity = palette.particleOpacity;
      renderStill();
    };

    applyPaletteRef.current = applyPalette;

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;

      const time = performance.now() / 1000;
      pointerX += (pointerTargetX - pointerX) * 0.045;
      pointerY += (pointerTargetY - pointerY) * 0.045;

      const ease = 0.06;
      lineMaterial.color.lerp(targets.line, ease);
      ringMaterial.color.lerp(targets.line, ease);
      accentMaterial.color.lerp(targets.accent, ease);
      coreMaterial.color.lerp(targets.core, ease);
      satelliteMaterial.color.lerp(targets.satellite, ease);
      particleMaterial.color.lerp(targets.particle, ease);

      eased.lineOpacity = lerp(eased.lineOpacity, targets.lineOpacity, ease);
      eased.ringOpacity = lerp(eased.ringOpacity, targets.ringOpacity, ease);
      eased.particleOpacity = lerp(eased.particleOpacity, targets.particleOpacity, ease);
      lineMaterial.opacity = eased.lineOpacity;
      ringMaterial.opacity = eased.ringOpacity;
      particleMaterial.opacity = eased.particleOpacity;

      rig.rotation.y = time * 0.045 + pointerX * 0.22 - scrollOffset * 0.5;
      rig.rotation.x = 0.18 + pointerY * 0.1;
      rig.position.y = scrollOffset * 0.9;
      rig.position.x = pointerX * 0.18;

      rings.forEach((ring, index) => {
        ring.rotation.z = time * (0.02 + index * 0.008) * (index % 2 === 0 ? 1 : -1);
      });

      arc.rotation.z = 0.45 + time * 0.045;
      core.rotation.y = time * 0.22;
      core.rotation.x = time * 0.14;
      seed.rotation.y = -time * 0.4;

      const satelliteAngle = time * 0.16;
      satellite.position.set(Math.cos(satelliteAngle) * 2.72, Math.sin(satelliteAngle) * 2.72, 0);
      satellite.position.applyAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2 + 0.2);

      particles.rotation.y = -time * 0.012;

      camera.position.x = pointerX * 0.25;
      camera.position.y = -pointerY * 0.18;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.02 },
    );

    resize();
    observer.observe(host);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      renderStill();
      window.addEventListener('resize', renderStill);
    } else {
      tick();
    }

    return () => {
      applyPaletteRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('resize', renderStill);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    };
  }, [reducedMotion]);

  // Runs during commit, before the view-transition snapshot is captured.
  useLayoutEffect(() => {
    applyPaletteRef.current?.(theme);
  }, [theme]);

  return <canvas ref={canvasRef} className="scene" aria-hidden="true" />;
}
