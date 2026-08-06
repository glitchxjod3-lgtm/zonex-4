import { useEffect, useRef, useState } from 'react';

const ROBOT_IMG = '/assets/images/WhatsApp_Image_2026-08-06_at_6.15.56_PM.jpeg';

// Eye positions as % of image dimensions (left, right eyes in the image)
// The robot face is centered; eyes sit roughly at ~38% from top, ±21% from center
const EYES = [
  { left: '35%', top: '37%' },  // left eye
  { left: '55%', top: '37%' },  // right eye
];

export function AIRobot() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isTouchDevice = useRef(typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches);

  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (isTouchDevice.current) return;

    const onMouseMove = (e: MouseEvent) => {
      const { innerWidth: W, innerHeight: H } = window;
      // Normalise to [-1, 1]
      const nx = (e.clientX / W) * 2 - 1;
      const ny = (e.clientY / H) * 2 - 1;
      // Max ±15 deg tilt
      targetRef.current.x = -ny * 15;
      targetRef.current.y = nx * 15;
    };

    const animate = () => {
      const lerp = 0.06;
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * lerp;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * lerp;
      setTilt({ x: currentRef.current.x, y: currentRef.current.y });
      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const transform = isTouchDevice.current
    ? undefined
    : `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;

  return (
    <div
      ref={wrapperRef}
      className="robot-scene-wrapper"
      style={{ perspective: '800px' }}
    >
      {/* Ambient outer glow ring */}
      <div className="robot-outer-glow" />

      {/* Image + overlays container — this is what tilts */}
      <div
        className="robot-tilt-card"
        style={{
          transform,
          transition: isTouchDevice.current ? undefined : 'none',
          willChange: 'transform',
        }}
      >
        {/* Robot image — full width, edge-to-edge, never cropped */}
        <img
          src={ROBOT_IMG}
          alt="ZoneX AI Robot Mascot"
          draggable={false}
          className="robot-img"
        />

        {/* Eye glow overlays */}
        {EYES.map((eye, i) => (
          <span
            key={i}
            className={`eye-glow eye-glow-${i % 2 === 0 ? 'left' : 'right'}`}
            style={{ left: eye.left, top: eye.top }}
          />
        ))}

        {/* Full-face ambient purple sheen that pulses subtly */}
        <div className="robot-face-sheen" />
      </div>
    </div>
  );
}
