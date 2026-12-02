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
  accentTwo: string;
  particle: string;
  outerOpacity: number;
  innerOpacity: number;
  particleOpacity: number;
  ringOpacity: number;
  shardOpacity: number;
  glowBase: number;
  glowAmp: number;
};

const PALETTES: Record<SceneTheme, Palette> = {
  dark: {
    line: '#c4b5fd',
    accent: '#8b5cf6',
    accentTwo: '#22d3ee',
    particle: '#a78bfa',
    outerOpacity: 0.24,
    innerOpacity: 0.34,
    particleOpacity: 0.66,
    ringOpacity: 0.2,
    shardOpacity: 0.48,
    glowBase: 0.48,
    glowAmp: 0.12,
  },
  light: {
    line: '#4c1d95',
    accent: '#6d28d9',
    accentTwo: '#0e7490',
    particle: '#5b21b6',
    outerOpacity: 0.16,
    innerOpacity: 0.22,
    particleOpacity: 0.4,
    ringOpacity: 0.13,
    shardOpacity: 0.28,
    glowBase: 0.24,
    glowAmp: 0.06,
  },
};

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

/**
 * A single fixed WebGL canvas behind the whole page.
 *
 * Design budget: one wireframe core, three orbit rings, a particle shell and
 * eight drifting shards. Everything is line/point geometry, so the scene stays
 * cheap while the page scrolls. The camera drifts forward with scroll progress
 * and the whole rig leans toward the pointer with a lazy spring.
 *
 * The scene is built once. Theme changes only retarget the palette, and every
 * tick eases toward it - so switching dark/light never rebuilds geometry or
 * re-randomises the particles.
 */
export default function Scene({ theme, reducedMotion }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const applyPaletteRef = useRef<((next: SceneTheme) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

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
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 0, 9.4);

    const rig = new THREE.Group();
    scene.add(rig);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(value: T): T => {
      disposables.push(value);
      return value;
    };

    // Outer wireframe shell: the silhouette of the whole page.
    const outerGeo = track(new THREE.IcosahedronGeometry(1.92, 1));
    const outerWire = track(new THREE.WireframeGeometry(outerGeo));
    const outerMaterial = track(
      new THREE.LineBasicMaterial({
        color: palette.line,
        transparent: true,
        opacity: palette.outerOpacity,
      }),
    );
    const outer = new THREE.LineSegments(outerWire, outerMaterial);
    rig.add(outer);

    // Inner counter-rotating cage: a second rhythm against the first.
    const innerGeo = track(new THREE.IcosahedronGeometry(1.24, 0));
    const innerWire = track(new THREE.WireframeGeometry(innerGeo));
    const innerMaterial = track(
      new THREE.LineBasicMaterial({
        color: palette.accentTwo,
        transparent: true,
        opacity: palette.innerOpacity,
      }),
    );
    const inner = new THREE.LineSegments(innerWire, innerMaterial);
    rig.add(inner);

    // Core and its bloom.
    const coreMaterial = track(
      new THREE.MeshBasicMaterial({
        color: palette.accent,
        transparent: true,
        opacity: 0.92,
      }),
    );
    const core = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.32, 0)), coreMaterial);
    rig.add(core);

    const glowTexture = (() => {
      const size = 128;
      const surface = document.createElement('canvas');
      surface.width = size;
      surface.height = size;
      const context = surface.getContext('2d');
      if (context) {
        const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(0.22, 'rgba(255,255,255,0.5)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        context.fillStyle = gradient;
        context.fillRect(0, 0, size, size);
      }
      const texture = new THREE.CanvasTexture(surface);
      texture.colorSpace = THREE.SRGBColorSpace;
      return track(texture);
    })();

    const glowMaterial = track(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: palette.accent,
        transparent: true,
        opacity: palette.glowBase,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.set(4.6, 4.6, 1);
    rig.add(glow);

    // Orbit rings. Thin tori read as pen strokes rather than objects.
    const rings: THREE.Mesh[] = [];
    const ringMaterials: THREE.MeshBasicMaterial[] = [];
    const ringTargets: string[] = [];
    const ringRadii = [2.55, 3.05, 3.62];
    ringRadii.forEach((radius, index) => {
      const color = index === 1 ? palette.accentTwo : palette.line;
      const geometry = track(new THREE.TorusGeometry(radius, 0.0055, 5, 180));
      const material = track(
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: palette.ringOpacity,
        }),
      );
      const ring = new THREE.Mesh(geometry, material);
      ring.rotation.x = Math.PI / 2 + index * 0.2;
      ring.rotation.y = index * 0.55;
      rig.add(ring);
      rings.push(ring);
      ringMaterials.push(material);
      ringTargets.push(index === 1 ? 'accentTwo' : 'line');
    });

    // Particle shell. Flattened on Y so it reads as a field, not a ball.
    const particleCount = 1500;
    const positions = new Float32Array(particleCount * 3);
    for (let index = 0; index < particleCount; index += 1) {
      const radius = 1.9 + Math.random() * 7.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[index * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[index * 3 + 1] = Math.cos(phi) * radius * 0.68;
      positions[index * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;
    }
    const particleGeometry = track(new THREE.BufferGeometry());
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMaterial = track(
      new THREE.PointsMaterial({
        color: palette.particle,
        size: 0.032,
        transparent: true,
        opacity: palette.particleOpacity,
        sizeAttenuation: true,
        depthWrite: false,
      }),
    );
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Debris: small tetrahedra orbiting the core.
    const shards: THREE.LineSegments[] = [];
    const shardMaterials: THREE.LineBasicMaterial[] = [];
    const shardTargets: string[] = [];
    for (let index = 0; index < 8; index += 1) {
      const size = 0.11 + Math.random() * 0.2;
      const color = index % 2 === 0 ? palette.accentTwo : palette.line;
      const geometry = track(new THREE.WireframeGeometry(track(new THREE.TetrahedronGeometry(size, 0))));
      const material = track(
        new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: palette.shardOpacity,
        }),
      );
      const shard = new THREE.LineSegments(geometry, material);
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.3 + Math.random() * 2.8;
      shard.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 3.4, Math.sin(angle) * radius);
      rig.add(shard);
      shards.push(shard);
      shardMaterials.push(material);
      shardTargets.push(index % 2 === 0 ? 'accentTwo' : 'line');
    }

    // Eased palette state. The tick pulls these toward the active palette.
    const targets = {
      line: new THREE.Color(palette.line),
      accent: new THREE.Color(palette.accent),
      accentTwo: new THREE.Color(palette.accentTwo),
      particle: new THREE.Color(palette.particle),
    };
    const eased = {
      outer: palette.outerOpacity,
      inner: palette.innerOpacity,
      particle: palette.particleOpacity,
      ring: palette.ringOpacity,
      shard: palette.shardOpacity,
      glowBase: palette.glowBase,
      glowAmp: palette.glowAmp,
    };

    let baseX = 1.2;
    let baseScale = 1;
    let scrollMax = 1;
    let progress = 0;
    let frame = 0;
    let frameFade = 1;

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      const narrow = width < 900;
      baseX = narrow ? 0 : 1.15;
      baseScale = narrow ? 0.82 : 1;
      rig.position.x = baseX;
      rig.scale.setScalar(baseScale);

      scrollMax = Math.max(1, document.documentElement.scrollHeight - height);
    };

    resize();

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;

    const onPointer = (event: PointerEvent) => {
      pointerTargetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTargetY = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const onScroll = () => {
      scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);

    const clock = new THREE.Clock();

    const renderStill = () => {
      rig.rotation.set(0.12, 0.35, 0);
      rig.position.set(baseX, -progress * 1.15, 0);
      rig.scale.setScalar(baseScale);
      camera.position.set(0, 0, 9.4 - progress * 2.7);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    /**
     * Retargets the palette. In motion mode the tick lerps toward these values,
     * so a theme switch is a soft colour drift instead of a hard cut.
     */
    const applyPalette = (next: SceneTheme) => {
      palette = PALETTES[next];
      targets.line.set(palette.line);
      targets.accent.set(palette.accent);
      targets.accentTwo.set(palette.accentTwo);
      targets.particle.set(palette.particle);

      if (!reducedMotion) return;

      // Static mode has no tick, so apply the new palette immediately.
      outerMaterial.color.set(palette.line);
      innerMaterial.color.set(palette.accentTwo);
      coreMaterial.color.set(palette.accent);
      glowMaterial.color.set(palette.accent);
      particleMaterial.color.set(palette.particle);
      ringMaterials.forEach((material, index) => material.color.set(palette[ringTargets[index] as 'line' | 'accentTwo']));
      shardMaterials.forEach((material, index) => material.color.set(palette[shardTargets[index] as 'line' | 'accentTwo']));
      eased.outer = palette.outerOpacity;
      eased.inner = palette.innerOpacity;
      eased.particle = palette.particleOpacity;
      eased.ring = palette.ringOpacity;
      eased.shard = palette.shardOpacity;
      eased.glowBase = palette.glowBase;
      eased.glowAmp = palette.glowAmp;
      outerMaterial.opacity = palette.outerOpacity * frameFade;
      innerMaterial.opacity = palette.innerOpacity * frameFade;
      particleMaterial.opacity = palette.particleOpacity * frameFade;
      ringMaterials.forEach((material) => {
        material.opacity = palette.ringOpacity * frameFade;
      });
      shardMaterials.forEach((material) => {
        material.opacity = palette.shardOpacity * frameFade;
      });
      glowMaterial.opacity = palette.glowBase * frameFade;
      renderStill();
    };

    applyPaletteRef.current = applyPalette;

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (document.hidden) return;

      const time = clock.getElapsedTime();
      const targetProgress = Math.min(1, Math.max(0, window.scrollY / scrollMax));
      progress += (targetProgress - progress) * 0.055;
      pointerX += (pointerTargetX - pointerX) * 0.045;
      pointerY += (pointerTargetY - pointerY) * 0.045;

      // The scene is the hero's stage, not wallpaper for the whole page:
      // it recedes and drifts aside as the content takes over.
      const fade = 1 - progress * 0.68;
      frameFade = fade;

      // Colour and weight drift toward the active palette (~0.35s to settle).
      const ease = 0.075;
      outerMaterial.color.lerp(targets.line, ease);
      innerMaterial.color.lerp(targets.accentTwo, ease);
      coreMaterial.color.lerp(targets.accent, ease);
      glowMaterial.color.lerp(targets.accent, ease);
      particleMaterial.color.lerp(targets.particle, ease);
      ringMaterials.forEach((material, index) => {
        material.color.lerp(targets[ringTargets[index] as 'line' | 'accentTwo'], ease);
      });
      shardMaterials.forEach((material, index) => {
        material.color.lerp(targets[shardTargets[index] as 'line' | 'accentTwo'], ease);
      });

      eased.outer = lerp(eased.outer, palette.outerOpacity, ease);
      eased.inner = lerp(eased.inner, palette.innerOpacity, ease);
      eased.particle = lerp(eased.particle, palette.particleOpacity, ease);
      eased.ring = lerp(eased.ring, palette.ringOpacity, ease);
      eased.shard = lerp(eased.shard, palette.shardOpacity, ease);
      eased.glowBase = lerp(eased.glowBase, palette.glowBase, ease);
      eased.glowAmp = lerp(eased.glowAmp, palette.glowAmp, ease);

      outerMaterial.opacity = eased.outer * fade;
      innerMaterial.opacity = eased.inner * fade;
      particleMaterial.opacity = eased.particle * fade;
      coreMaterial.opacity = 0.92 * (1 - progress * 0.35);
      ringMaterials.forEach((material) => {
        material.opacity = eased.ring * fade;
      });
      shardMaterials.forEach((material) => {
        material.opacity = eased.shard * fade;
      });

      rig.rotation.y = time * 0.055 + progress * 1.75 + pointerX * 0.32;
      rig.rotation.x = pointerY * 0.16 + progress * 0.26;
      rig.position.y = -progress * 1.15;
      rig.position.x = baseX + pointerX * 0.16 + progress * 2.2;
      rig.scale.setScalar(baseScale * (1 - progress * 0.18));

      camera.position.z = 9.4 - progress * 2.7;
      camera.position.x = pointerX * 0.34;
      camera.position.y = -pointerY * 0.22;
      camera.lookAt(0, 0, 0);

      inner.rotation.y = -time * 0.16;
      inner.rotation.z = time * 0.1;

      core.rotation.y = time * 0.55;
      core.rotation.x = time * 0.32;

      glowMaterial.opacity = (eased.glowBase + Math.sin(time * 1.6) * eased.glowAmp) * fade;

      rings.forEach((ring, index) => {
        const direction = index % 2 === 0 ? 1 : -1;
        ring.rotation.z = time * (0.045 + index * 0.018) * direction;
      });

      shards.forEach((shard, index) => {
        shard.rotation.x = time * (0.18 + index * 0.025);
        shard.rotation.y = time * (0.14 + index * 0.02);
        shard.position.y += Math.sin(time * 0.7 + index) * 0.0016;
      });

      particles.rotation.y = -time * 0.018;
      particles.rotation.x = pointerY * 0.03;

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderStill();
      window.addEventListener('resize', renderStill);
    } else {
      tick();
    }

    return () => {
      applyPaletteRef.current = null;
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('resize', renderStill);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    };
    // The canvas is built once; theme changes retarget the palette below.
  }, [reducedMotion]);

  // Runs during the commit, before the view-transition snapshot is taken.
  useLayoutEffect(() => {
    applyPaletteRef.current?.(theme);
  }, [theme]);

  return <canvas ref={canvasRef} className="scene" aria-hidden="true" />;
}
