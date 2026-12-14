import { useRef } from 'react';

export type SceneTheme = 'dark' | 'light';

interface SceneSSRProps {
  theme: SceneTheme;
  reducedMotion: boolean;
}

export default function SceneSSR({ theme: _theme }: SceneSSRProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  return <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />;
}