import { useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SceneTheme = 'dark' | 'light';

interface SceneProps {
  theme: SceneTheme;
  reducedMotion: boolean;
  ssr?: boolean;
}

type Palette = {
  metal: string;
  accent: string;
  particle: string;
  particleOpacity: number;
};

const PALETTES: Record<SceneTheme, Palette> = {
  dark: {
    metal: '#9aa1ae',
    accent: '#7a5cff',
    particle: '#6a6f7c',
    particleOpacity: 0.4,
  },
  light: {
    metal: '#767b85',
    accent: '#5a3ce0',
    particle: '#7d828d',
    particleOpacity: 0.3,
  },
};

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

/**
 * The signal form.
 *
 * A ruled surface: fifty-four straight metal lines between two rings, in two
 * crossing families. With no shaded faces there is nothing to look plastic -
 * the object is read as a weave, and twisting the rings morphs it. Built once;
 * scroll twists and lifts it, the pointer tilts it, and the palette is
 * retargeted in place on theme change.
 */
export default function Scene({ theme, reducedMotion, ssr = false }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const applyPaletteRef = useRef<((next: SceneTheme) => void) | null>(null);

  // SSR: render a static canvas without three.js initialization
  if (ssr) {
    return <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />;
  }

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
      new THREE.LineBasicMaterial({
        color: palette.metal,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        vertexColors: true,
      }),
    );
    const accent = track(
      new THREE.MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.95 }),
    );
    const signalMaterial = track(
      new THREE.LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.6 }),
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

    // The signal form: an hourglass woven from straight metal lines between
    // three rings - narrow waist, open mouths. With no shaded faces there is
    // nothing to look plastic; the piece reads as a weave of light, and
    // twisting one ring against the next morphs the whole surface.
    const rings = [
      { y: -1.45, radius: 0.98 },
      { y: 0, radius: 0.46 },
      { y: 1.45, radius: 0.98 },
    ];
    const perFamily = 46;
    const families = 2;
    const halves = rings.length - 1;
    const lineCount = perFamily * families * halves;

    const lattice = (() => {
      const positions = new Float32Array(lineCount * 2 * 3);
      const colors = new Float32Array(lineCount * 2 * 3);
      const geometry = track(new THREE.BufferGeometry());
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const mesh = new THREE.LineSegments(geometry, metal);
      rig.add(mesh);
      return { geometry, positions, colors };
    })();

    // Ends fade out, waist stays bright - the form dissolves into the page
    // instead of stopping at a hard rim.
    const shade = (y: number) => 0.16 + 0.84 * (1 - Math.min(1, Math.abs(y) / 1.45));

    const writeLattice = (twist: number) => {
      const { positions, colors } = lattice;
      let cursor = 0;
      for (let half = 0; half < halves; half += 1) {
        const from = rings[half];
        const to = rings[half + 1];
        for (let family = 0; family < families; family += 1) {
          const direction = family === 0 ? 1 : -1;
          for (let index = 0; index < perFamily; index += 1) {
            const bottom = (index / perFamily) * Math.PI * 2;
            const top = bottom + direction * twist;
            positions[cursor] = Math.cos(bottom) * from.radius;
            positions[cursor + 1] = from.y;
            positions[cursor + 2] = Math.sin(bottom) * from.radius;
            positions[cursor + 3] = Math.cos(top) * to.radius;
            positions[cursor + 4] = to.y;
            positions[cursor + 5] = Math.sin(top) * to.radius;

            const bottomShade = shade(from.y);
            const topShade = shade(to.y);
            colors[cursor] = bottomShade;
            colors[cursor + 1] = bottomShade;
            colors[cursor + 2] = bottomShade;
            colors[cursor + 3] = topShade;
            colors[cursor + 4] = topShade;
            colors[cursor + 5] = topShade;
            cursor += 6;
          }
        }
      }
      lattice.geometry.attributes.position.needsUpdate = true;
      lattice.geometry.attributes.color.needsUpdate = true;
    };
    writeLattice(0.95);

    // One accent path threading the waist, so colour arrives as a single
    // decision instead of a gradient.
    const signalPoints: THREE.Vector3[] = [];
    for (let index = 0; index <= 220; index += 1) {
      const t = index / 220;
      const angle = t * Math.PI * 2 * 1.6;
      const radius = 0.3 + Math.abs(2 * t - 1) * 0.42;
      signalPoints.push(
        new THREE.Vector3(Math.cos(angle) * radius, (t - 0.5) * 2.86, Math.sin(angle) * radius),
      );
    }
    const signalGeometry = track(new THREE.BufferGeometry().setFromPoints(signalPoints));
    const signal = new THREE.Line(signalGeometry, signalMaterial);
    rig.add(signal);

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
      accent: new THREE.Color(palette.accent),
      particle: new THREE.Color(palette.particle),
      particleOpacity: palette.particleOpacity,
    };

    let frame = 0;
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollProgress = 0;
    let baseX = 0;
    let baseY = 0;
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
      rig.scale.setScalar(narrow ? 0.58 : 1);
      baseX = narrow ? 1.02 : 2.1;
      baseY = narrow ? -0.5 : 0;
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
      rig.position.set(baseX, baseY, 0);
      camera.position.set(0, 0, 10.4);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    const applyPalette = (next: SceneTheme) => {
      palette = PALETTES[next];
      targets.metal.set(palette.metal);
      targets.accent.set(palette.accent);
      targets.particle.set(palette.particle);
      targets.particleOpacity = palette.particleOpacity;

      if (!reducedMotion) return;

      metal.color.set(palette.metal);
      accent.color.set(palette.accent);
      signalMaterial.color.set(palette.accent);
      particleMaterial.color.set(palette.particle);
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
      accent.color.lerp(targets.accent, ease);
      signalMaterial.color.lerp(targets.accent, ease);
      particleMaterial.color.lerp(targets.particle, ease);
      particleMaterial.opacity = lerp(particleMaterial.opacity, targets.particleOpacity, ease);

      // On contact the body lifts back up and settles smaller, clear of the
      // link column.
      const dock = contactRise;
      rig.rotation.y = -0.42 + scroll * 1.15 + pointerX * 0.18 + time * 0.045;
      rig.rotation.x = 0.05 + pointerY * 0.08 - dock * 0.06;
      rig.position.y = lerp(-scroll * 2.4, 0.35, dock) + baseY;
      rig.position.x = baseX + pointerX * 0.14;

      // Twisting the top ring against the bottom morphs the whole surface:
      // the weave opens, closes, then opens on the other diagonal.
      writeLattice(0.95 + scroll * 1.15 + Math.sin(time * 0.22) * 0.08);
      signal.rotation.y = time * 0.03;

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
