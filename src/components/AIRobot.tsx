import { Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree, type ThreeElements } from '@react-three/fiber';
import {
  Float,
  Environment,
  RoundedBox,
  ContactShadows,
  MeshTransmissionMaterial,
} from '@react-three/drei';
import * as THREE from 'three';

type GroupProps = ThreeElements['group'];
type MeshProps = ThreeElements['mesh'];

const METAL_COLOR = '#3a4055';
const METAL_DARK = '#1a1e2e';
const ACCENT_CYAN = '#22d3ee';
const ACCENT_VIOLET = '#8b5cf6';

function MetalMaterial({
  color = METAL_COLOR,
  roughness = 0.25,
  metalness = 1,
  emissive,
  emissiveIntensity = 0,
}: {
  color?: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
}) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
    />
  );
}

function GlowingEye({ side }: { side: 1 | -1 }) {
  const lightRef = useRef<THREE.PointLight>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const irisRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const blink = Math.max(0, 1 - Math.pow(Math.sin(t * 0.8 + side) * 8, 2));
    const pulse = 0.7 + Math.sin(t * 2 + side) * 0.15;
    if (lightRef.current) {
      lightRef.current.intensity = (blink > 0.01 ? 2.5 : 0) * pulse;
    }
    if (coreRef.current) {
      const mat = coreRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = (blink > 0.01 ? 3 : 0.05) * pulse;
    }
    if (irisRef.current) {
      irisRef.current.scale.y = blink > 0.01 ? 1 : 0.05;
    }
  });

  return (
    <group position={[side * 0.18, 0.02, 0.31]}>
      {/* Eye socket glow */}
      <mesh ref={irisRef}>
        <sphereGeometry args={[0.075, 24, 24]} />
        <meshStandardMaterial
          color={ACCENT_CYAN}
          emissive={ACCENT_CYAN}
          emissiveIntensity={2.5}
          roughness={0.1}
          metalness={0.3}
          toneMapped={false}
        />
      </mesh>
      {/* Bright core */}
      <mesh ref={coreRef} position={[0, 0, 0.03]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={ACCENT_CYAN}
          emissiveIntensity={3}
          roughness={0}
          metalness={0}
          toneMapped={false}
        />
      </mesh>
      {/* Point light for real-time glow casting */}
      <pointLight
        ref={lightRef}
        color={ACCENT_CYAN}
        intensity={2.5}
        distance={1.5}
        decay={2}
      />
    </group>
  );
}

function ForeheadSensor() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const pulse = 0.5 + Math.sin(state.clock.elapsedTime * 2.5) * 0.4;
    const mat = ref.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = pulse * 2;
  });
  return (
    <mesh ref={ref} position={[0, 0.38, 0.32]}>
      <sphereGeometry args={[0.04, 16, 16]} />
      <meshStandardMaterial
        color={ACCENT_CYAN}
        emissive={ACCENT_CYAN}
        emissiveIntensity={2}
        roughness={0.1}
        toneMapped={false}
      />
    </mesh>
  );
}

function EarModule({ side }: { side: 1 | -1 }) {
  return (
    <group position={[side * 0.5, -0.02, 0]}>
      <RoundedBox args={[0.12, 0.35, 0.18]} radius={0.05} smoothness={4}>
        <MetalMaterial color={METAL_DARK} roughness={0.35} />
      </RoundedBox>
      {/* Speaker grille rings */}
      <mesh position={[side * 0.061, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.06, 0.008, 8, 24]} />
        <meshStandardMaterial color={ACCENT_CYAN} emissive={ACCENT_CYAN} emissiveIntensity={0.5} roughness={0.3} toneMapped={false} />
      </mesh>
      <mesh position={[side * 0.061, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.035, 0.006, 8, 20]} />
        <meshStandardMaterial color={ACCENT_CYAN} emissive={ACCENT_CYAN} emissiveIntensity={0.3} roughness={0.3} toneMapped={false} />
      </mesh>
      {/* Indicator light */}
      <mesh position={[side * 0.061, 0.12, 0]}>
        <sphereGeometry args={[0.015, 12, 12]} />
        <meshStandardMaterial color={ACCENT_VIOLET} emissive={ACCENT_VIOLET} emissiveIntensity={1.5} roughness={0.2} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Antenna() {
  const tipRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!tipRef.current) return;
    const pulse = 0.6 + Math.sin(state.clock.elapsedTime * 3) * 0.4;
    const mat = tipRef.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = pulse * 2;
  });
  return (
    <group position={[0, 0.58, 0]}>
      <mesh>
        <cylinderGeometry args={[0.012, 0.018, 0.18, 12]} />
        <MetalMaterial color={METAL_DARK} roughness={0.3} />
      </mesh>
      <mesh ref={tipRef} position={[0, 0.13, 0]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial color={ACCENT_VIOLET} emissive={ACCENT_VIOLET} emissiveIntensity={2} roughness={0.1} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Neck() {
  return (
    <group position={[0, -0.55, 0]}>
      {/* Main neck column */}
      <mesh>
        <cylinderGeometry args={[0.18, 0.22, 0.2, 24]} />
        <MetalMaterial color={METAL_DARK} roughness={0.4} />
      </mesh>
      {/* Collar plate */}
      <RoundedBox args={[0.5, 0.08, 0.45]} radius={0.02} smoothness={3} position={[0, -0.08, 0]}>
        <MetalMaterial color={METAL_COLOR} roughness={0.3} />
      </RoundedBox>
      {/* Collar glow ring */}
      <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.21, 0.008, 8, 32]} />
        <meshStandardMaterial color={ACCENT_CYAN} emissive={ACCENT_CYAN} emissiveIntensity={1} roughness={0.3} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Bolt({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position}>
      <cylinderGeometry args={[0.018, 0.018, 0.01, 6]} />
      <MetalMaterial color="#6a7088" roughness={0.5} />
    </mesh>
  );
}

function RobotHead() {
  const groupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const targetRot = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    if (!groupRef.current) return;
    // Map pointer to rotation target
    const px = state.pointer.x;
    const py = state.pointer.y;
    targetRot.current.y = px * 0.6;
    targetRot.current.x = -py * 0.4;

    // Smooth lerp
    groupRef.current.rotation.y += (targetRot.current.y - groupRef.current.rotation.y) * 0.05;
    groupRef.current.rotation.x += (targetRot.current.x - groupRef.current.rotation.x) * 0.05;
  });

  const headArgs: [number, number, number] = useMemo(() => [0.9, 1.05, 0.85], []);

  return (
    <group ref={groupRef}>
      {/* ===== Main head core ===== */}
      <RoundedBox args={headArgs} radius={0.18} smoothness={6}>
        <MetalMaterial color={METAL_COLOR} roughness={0.22} metalness={1} />
      </RoundedBox>

      {/* ===== Face plate (slightly raised, darker) ===== */}
      <RoundedBox args={[0.7, 0.55, 0.08]} radius={0.08} smoothness={4} position={[0, 0, 0.42]}>
        <MetalMaterial color={METAL_DARK} roughness={0.15} metalness={1} />
      </RoundedBox>

      {/* ===== Visor (dark glass) ===== */}
      <mesh position={[0, 0.02, 0.45]}>
        <boxGeometry args={[0.62, 0.16, 0.04]} />
        <MeshTransmissionMaterial
          thickness={0.1}
          roughness={0.05}
          transmission={0.9}
          ior={1.5}
          color="#0a0e1a"
          attenuationDistance={0.5}
          attenuationColor="#001a2a"
          chromaticAberration={0.02}
          backside
        />
      </mesh>

      {/* ===== Eyes ===== */}
      <GlowingEye side={-1} />
      <GlowingEye side={1} />

      {/* ===== Forehead sensor ===== */}
      <ForeheadSensor />

      {/* ===== Forehead panel detail ===== */}
      <RoundedBox args={[0.65, 0.12, 0.06]} radius={0.03} smoothness={3} position={[0, 0.3, 0.43]}>
        <MetalMaterial color={METAL_DARK} roughness={0.2} />
      </RoundedBox>

      {/* ===== Chin / jaw plate ===== */}
      <RoundedBox args={[0.6, 0.22, 0.12]} radius={0.06} smoothness={4} position={[0, -0.35, 0.38]}>
        <MetalMaterial color={METAL_DARK} roughness={0.3} />
      </RoundedBox>

      {/* Jaw glow line */}
      <mesh position={[0, -0.28, 0.44]}>
        <boxGeometry args={[0.4, 0.008, 0.01]} />
        <meshStandardMaterial color={ACCENT_CYAN} emissive={ACCENT_CYAN} emissiveIntensity={1.5} roughness={0.3} toneMapped={false} />
      </mesh>

      {/* ===== Ear modules ===== */}
      <EarModule side={-1} />
      <EarModule side={1} />

      {/* ===== Antenna ===== */}
      <Antenna />

      {/* ===== Neck ===== */}
      <Neck />

      {/* ===== Bolts ===== */}
      <Bolt position={[-0.38, 0.42, 0.43]} />
      <Bolt position={[0.38, 0.42, 0.43]} />
      <Bolt position={[-0.38, -0.15, 0.43]} />
      <Bolt position={[0.38, -0.15, 0.43]} />

      {/* ===== Top crown plate ===== */}
      <RoundedBox args={[0.7, 0.1, 0.6]} radius={0.04} smoothness={4} position={[0, 0.52, 0]}>
        <MetalMaterial color={METAL_DARK} roughness={0.2} />
      </RoundedBox>

      {/* Crown glow strip */}
      <mesh position={[0, 0.56, 0.25]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.5, 0.008, 0.02]} />
        <meshStandardMaterial color={ACCENT_VIOLET} emissive={ACCENT_VIOLET} emissiveIntensity={1.2} roughness={0.3} toneMapped={false} />
      </mesh>

      {/* ===== Side panel lines (cheek vents) ===== */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.45, -0.1, 0.15]}>
          <mesh rotation={[0, 0, 0]}>
            <boxGeometry args={[0.005, 0.15, 0.02]} />
            <meshStandardMaterial color={ACCENT_CYAN} emissive={ACCENT_CYAN} emissiveIntensity={0.8} roughness={0.3} toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <boxGeometry args={[0.005, 0.1, 0.02]} />
            <meshStandardMaterial color={ACCENT_CYAN} emissive={ACCENT_CYAN} emissiveIntensity={0.5} roughness={0.3} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function SceneContents() {
  return (
    <>
      {/* Ambient + key lighting */}
      <ambientLight intensity={0.3} color="#4a5a80" />
      <directionalLight position={[3, 5, 4]} intensity={1.2} color="#ffffff" castShadow />
      <directionalLight position={[-3, 2, 2]} intensity={0.6} color={ACCENT_VIOLET} />
      <pointLight position={[0, -2, 3]} intensity={0.8} color={ACCENT_CYAN} distance={6} />

      {/* Environment for metallic reflections */}
      <Environment preset="city" />

      {/* Floating robot with breathing idle animation */}
      <Float
        speed={1.2}
        rotationIntensity={0.15}
        floatIntensity={0.4}
        floatingRange={[-0.05, 0.05]}
      >
        <RobotHead />
      </Float>

      {/* Soft contact shadow beneath */}
      <ContactShadows
        position={[0, -1.3, 0]}
        opacity={0.35}
        scale={4}
        blur={2.5}
        far={3}
        color="#000000"
      />
    </>
  );
}

export function AIRobot() {
  return (
    <Canvas
      camera={{ position: [0, 0, 3.2], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
      }}
    >
      <Suspense fallback={null}>
        <SceneContents />
      </Suspense>
    </Canvas>
  );
}
