import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BRAIN_RADIUS } from '../../data/officeData';
import { useOfficeStore } from '../../store/useOfficeStore';

const ORBIT_NODE_COUNT = 28;

export function TheBrain() {
  const brain = useOfficeStore((s) => s.brain);
  const selectedRoomId = useOfficeStore((s) => s.selectedRoomId);
  const resetCamera = useOfficeStore((s) => s.resetCamera);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const gyroARef = useRef<THREE.Mesh>(null);
  const gyroBRef = useRef<THREE.Mesh>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.Group>(null);

  const nodePositions = useMemo(() => {
    const arr: Array<{ angle: number; radius: number; height: number; speed: number; color: string }> = [];
    const palette = ['#60a5fa', '#818cf8', '#38bdf8', '#c084fc', '#2dd4bf'];
    for (let i = 0; i < ORBIT_NODE_COUNT; i++) {
      arr.push({
        angle: (i / ORBIT_NODE_COUNT) * Math.PI * 2,
        radius: 1.55 + (i % 4) * 0.42,
        height: 1.7 + Math.sin(i * 1.9) * 1.15 + (i % 3) * 0.35,
        speed: 0.28 + (i % 5) * 0.08,
        color: palette[i % palette.length],
      });
    }
    return arr;
  }, []);

  const beamMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uColorBottom: { value: new THREE.Color('#38bdf8') },
        uColorTop: { value: new THREE.Color('#6366f1') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorBottom;
        uniform vec3 uColorTop;
        varying vec2 vUv;
        void main() {
          float fadeY = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.22, 1.0, vUv.y));
          float pulse = 0.8 + 0.2 * sin(vUv.y * 10.0 - uTime * 2.1);
          float verticalStreak = 0.72 + 0.28 * sin(vUv.x * 25.1327 + uTime * 0.7);
          vec3 col = mix(uColorBottom, uColorTop, vUv.y);
          float alpha = fadeY * pulse * verticalStreak * 0.26;
          gl_FragColor = vec4(col * 1.35, alpha);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      beamMaterial.dispose();
    };
  }, [beamMaterial]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    beamMaterial.uniforms.uTime.value = t;

    if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.12;
    if (innerRingRef.current) innerRingRef.current.rotation.z -= delta * 0.22;

    if (orbRef.current) {
      orbRef.current.rotation.y += delta * 0.28;
      orbRef.current.rotation.x = Math.sin(t * 0.45) * 0.22;
      orbRef.current.position.y = 2.65 + Math.sin(t * 1.25) * 0.14;
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.position.y = 2.65 + Math.sin(t * 1.25) * 0.14;
      const s = 1 + Math.sin(t * 2.4) * 0.08;
      innerCoreRef.current.scale.setScalar(s);
    }
    if (gyroARef.current) {
      gyroARef.current.position.y = 2.65 + Math.sin(t * 1.25) * 0.14;
      gyroARef.current.rotation.x = 0.85 + t * 0.35;
      gyroARef.current.rotation.y = t * 0.2;
    }
    if (gyroBRef.current) {
      gyroBRef.current.position.y = 2.65 + Math.sin(t * 1.25) * 0.14;
      gyroBRef.current.rotation.z = 0.9 - t * 0.28;
      gyroBRef.current.rotation.y = -t * 0.32;
    }
    if (nodesRef.current) {
      nodesRef.current.rotation.y += delta * 0.16;
    }
    if (beamRef.current) {
      beamRef.current.scale.x = 1 + Math.sin(t * 1.5) * 0.04;
      beamRef.current.scale.z = 1 + Math.sin(t * 1.5) * 0.04;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Base tiered circular platform */}
      <mesh position={[0, 0.11, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[BRAIN_RADIUS + 0.55, BRAIN_RADIUS + 0.85, 0.22, 48]} />
        <meshStandardMaterial color="#0b162d" roughness={0.55} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[BRAIN_RADIUS - 0.1, BRAIN_RADIUS + 0.22, 0.2, 48]} />
        <meshStandardMaterial color="#101f3f" roughness={0.42} metalness={0.62} />
      </mesh>
      <mesh position={[0, 0.42, 0]} receiveShadow>
        <cylinderGeometry args={[BRAIN_RADIUS - 1.15, BRAIN_RADIUS - 0.95, 0.12, 40]} />
        <meshStandardMaterial color="#132952" roughness={0.35} metalness={0.7} />
      </mesh>

      {/* Concentric glowing rings on platform surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.24, 0]}>
        <ringGeometry args={[BRAIN_RADIUS + 0.46, BRAIN_RADIUS + 0.54, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} toneMapped={false} />
      </mesh>

      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.39, 0]}>
        <ringGeometry args={[BRAIN_RADIUS - 0.48, BRAIN_RADIUS - 0.38, 64]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.95} toneMapped={false} />
      </mesh>

      {/* Segmented tick ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.4, 0]}>
        <ringGeometry args={[BRAIN_RADIUS - 0.9, BRAIN_RADIUS - 0.85, 32]} />
        <meshBasicMaterial color="#818cf8" transparent opacity={0.6} toneMapped={false} />
      </mesh>

      <mesh ref={innerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.49, 0]}>
        <ringGeometry args={[1.38, 1.5, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={1.0} toneMapped={false} />
      </mesh>

      {/* Subtle bright emissive core disk beneath orb */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.485, 0]}>
        <circleGeometry args={[1.32, 40]} />
        <meshBasicMaterial color="#1d4ed8" transparent opacity={0.45} />
      </mesh>

      {/* Vertical energy light beam */}
      <mesh ref={beamRef} position={[0, 4.9, 0]} material={beamMaterial}>
        <cylinderGeometry args={[0.92, 1.55, 9.2, 32, 1, true]} />
      </mesh>

      {/* Inner bright core pillar */}
      <mesh position={[0, 3.6, 0]}>
        <cylinderGeometry args={[0.18, 0.52, 6.2, 16, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer Wireframe Brain Orb */}
      <mesh ref={orbRef} position={[0, 2.65, 0]}>
        <icosahedronGeometry args={[1.18, 2]} />
        <meshBasicMaterial color="#67e8f9" wireframe transparent opacity={0.85} toneMapped={false} />
      </mesh>

      {/* Inner glowing translucent core */}
      <mesh ref={innerCoreRef} position={[0, 2.65, 0]}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.95} toneMapped={false} />
      </mesh>

      {/* Outer orbital gyro rings */}
      <mesh ref={gyroARef} position={[0, 2.65, 0]}>
        <torusGeometry args={[1.62, 0.028, 12, 72]} />
        <meshBasicMaterial color="#818cf8" transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <mesh ref={gyroBRef} position={[0, 2.65, 0]}>
        <torusGeometry args={[1.92, 0.022, 12, 72]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.68} toneMapped={false} />
      </mesh>

      {/* Orbiting data-node particles */}
      <group ref={nodesRef}>
        {nodePositions.map((n, i) => (
          <mesh
            key={i}
            position={[
              Math.cos(n.angle) * n.radius,
              n.height,
              Math.sin(n.angle) * n.radius,
            ]}
          >
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color={n.color} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* 8 small anchor beacons around outer base aligned with paths */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = ((-135 + i * 45) * Math.PI) / 180;
        const r = BRAIN_RADIUS + 0.56;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * r, 0.25, Math.sin(angle) * r]}
          >
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshBasicMaterial color="#7dd3fc" toneMapped={false} />
          </mesh>
        );
      })}

      {/* Soft central glow light */}
      <pointLight position={[0, 2.9, 0]} color="#38bdf8" intensity={6.5} distance={16} decay={1.6} />

      {/* Floating shared-memory label */}
      <Html
        position={[0, 4.95, 0]}
        center
        zIndexRange={[10, 0]}
        style={{
          pointerEvents: 'auto',
          transition: 'opacity 220ms ease',
          opacity: selectedRoomId ? 0.25 : 1,
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            resetCamera();
          }}
          className="group whitespace-nowrap rounded-full bg-[#07132a]/85 backdrop-blur-md border border-sky-400/35 px-3.5 py-1.5 shadow-[0_0_24px_rgba(56,189,248,0.22)] hover:border-sky-300/60 transition-colors flex items-center gap-2"
        >
          <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8] animate-pulse" />
          <span className="font-mono text-[10.5px] font-semibold tracking-wider text-sky-100">
            {brain.label}
          </span>
          <span className="text-sky-400/50">·</span>
          <span className="font-mono text-[10.5px] text-sky-300">
            {brain.notesCount.toLocaleString()} notes
          </span>
          <span className="text-sky-400/50">·</span>
          <span className="font-mono text-[10.5px] text-slate-300">
            {brain.sharedMemoryStatus}
          </span>
        </button>
      </Html>
    </group>
  );
}
