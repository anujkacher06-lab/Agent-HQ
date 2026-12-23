import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AgentCharacterProps {
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  hasHeadset?: boolean;
  isRunning?: boolean;
  mode?: 'seated' | 'walking';
  phaseOffset?: number;
}

export function AgentCharacter({
  shirtColor,
  hairColor,
  skinColor,
  hasHeadset = false,
  isRunning = true,
  mode = 'seated',
  phaseOffset = 0,
}: AgentCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime + phaseOffset;

    if (mode === 'seated') {
      const speed = isRunning ? 9.5 : 1.8;
      const amp = isRunning ? 0.045 : 0.008;

      if (leftArmRef.current) {
        leftArmRef.current.position.y = 0.56 + Math.sin(t * speed) * amp;
        leftArmRef.current.rotation.x = -0.95 + Math.sin(t * speed) * (isRunning ? 0.14 : 0.02);
      }
      if (rightArmRef.current) {
        rightArmRef.current.position.y = 0.56 + Math.cos(t * speed * 1.12) * amp;
        rightArmRef.current.rotation.x = -0.95 + Math.cos(t * speed * 1.12) * (isRunning ? 0.14 : 0.02);
      }
      if (headRef.current) {
        headRef.current.rotation.x = isRunning
          ? 0.1 + Math.sin(t * 2.2) * 0.06
          : 0.02 + Math.sin(t * 0.9) * 0.03;
        headRef.current.rotation.y = Math.sin(t * (isRunning ? 1.15 : 0.55)) * 0.09;
      }
    } else {
      // Walking stride animation
      const stride = Math.sin(t * 7.2);
      if (rootRef.current) {
        rootRef.current.position.y = Math.abs(stride) * 0.055;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = stride * 0.48;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -stride * 0.48;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.42;
      if (rightArmRef.current) rightArmRef.current.rotation.x = stride * 0.42;
      if (headRef.current) headRef.current.rotation.y = Math.sin(t * 1.4) * 0.06;
    }
  });

  if (mode === 'walking') {
    return (
      <group ref={rootRef}>
        {/* Legs */}
        <mesh ref={leftLegRef} position={[-0.085, 0.22, 0]} castShadow>
          <boxGeometry args={[0.1, 0.34, 0.11]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        <mesh ref={rightLegRef} position={[0.085, 0.22, 0]} castShadow>
          <boxGeometry args={[0.1, 0.34, 0.11]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {/* Torso */}
        <mesh position={[0, 0.54, 0]} castShadow>
          <boxGeometry args={[0.3, 0.34, 0.18]} />
          <meshStandardMaterial color={shirtColor} roughness={0.55} />
        </mesh>
        {/* Arms */}
        <mesh ref={leftArmRef} position={[-0.2, 0.54, 0]} castShadow>
          <boxGeometry args={[0.09, 0.28, 0.09]} />
          <meshStandardMaterial color={shirtColor} roughness={0.55} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.2, 0.54, 0]} castShadow>
          <boxGeometry args={[0.09, 0.28, 0.09]} />
          <meshStandardMaterial color={shirtColor} roughness={0.55} />
        </mesh>
        {/* Head */}
        <group ref={headRef} position={[0, 0.85, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.24, 0.24]} />
            <meshStandardMaterial color={skinColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.1, -0.01]}>
            <boxGeometry args={[0.26, 0.1, 0.26]} />
            <meshStandardMaterial color={hairColor} roughness={0.75} />
          </mesh>
          {/* Eyes facing +Z */}
          <mesh position={[-0.055, 0.01, 0.123]}>
            <boxGeometry args={[0.035, 0.04, 0.015]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.055, 0.01, 0.123]}>
            <boxGeometry args={[0.035, 0.04, 0.015]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
          {hasHeadset && (
            <>
              <mesh position={[-0.135, 0.01, 0]}>
                <boxGeometry args={[0.04, 0.09, 0.09]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.5} />
              </mesh>
              <mesh position={[0.135, 0.01, 0]}>
                <boxGeometry args={[0.04, 0.09, 0.09]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.5} />
              </mesh>
            </>
          )}
        </group>
      </group>
    );
  }

  // Seated typing character facing -Z (toward desk/monitors)
  return (
    <group ref={rootRef}>
      {/* Upper thighs / seated legs */}
      <mesh position={[-0.085, 0.34, -0.14]} castShadow>
        <boxGeometry args={[0.105, 0.1, 0.26]} />
        <meshStandardMaterial color="#1e293b" roughness={0.72} />
      </mesh>
      <mesh position={[0.085, 0.34, -0.14]} castShadow>
        <boxGeometry args={[0.105, 0.1, 0.26]} />
        <meshStandardMaterial color="#1e293b" roughness={0.72} />
      </mesh>
      {/* Lower legs */}
      <mesh position={[-0.085, 0.17, -0.24]} castShadow>
        <boxGeometry args={[0.095, 0.26, 0.095]} />
        <meshStandardMaterial color="#0f172a" roughness={0.78} />
      </mesh>
      <mesh position={[0.085, 0.17, -0.24]} castShadow>
        <boxGeometry args={[0.095, 0.26, 0.095]} />
        <meshStandardMaterial color="#0f172a" roughness={0.78} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <boxGeometry args={[0.31, 0.36, 0.19]} />
        <meshStandardMaterial color={shirtColor} roughness={0.52} />
      </mesh>

      {/* Articulated typing arms reaching forward (-Z) */}
      <mesh ref={leftArmRef} position={[-0.18, 0.56, -0.14]} rotation={[-0.95, 0, -0.12]} castShadow>
        <boxGeometry args={[0.085, 0.28, 0.085]} />
        <meshStandardMaterial color={shirtColor} roughness={0.52} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.18, 0.56, -0.14]} rotation={[-0.95, 0, 0.12]} castShadow>
        <boxGeometry args={[0.085, 0.28, 0.085]} />
        <meshStandardMaterial color={shirtColor} roughness={0.52} />
      </mesh>

      {/* Head */}
      <group ref={headRef} position={[0, 0.87, -0.01]}>
        <mesh castShadow>
          <boxGeometry args={[0.24, 0.24, 0.24]} />
          <meshStandardMaterial color={skinColor} roughness={0.62} />
        </mesh>
        {/* Hair cap */}
        <mesh position={[0, 0.095, 0.015]}>
          <boxGeometry args={[0.26, 0.11, 0.26]} />
          <meshStandardMaterial color={hairColor} roughness={0.75} />
        </mesh>
        {/* Hair back */}
        <mesh position={[0, 0.01, 0.1]}>
          <boxGeometry args={[0.25, 0.18, 0.07]} />
          <meshStandardMaterial color={hairColor} roughness={0.75} />
        </mesh>
        {/* Eyes facing -Z */}
        <mesh position={[-0.055, 0.0, -0.123]}>
          <boxGeometry args={[0.032, 0.036, 0.015]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.055, 0.0, -0.123]}>
          <boxGeometry args={[0.032, 0.036, 0.015]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>

        {/* Optional headset */}
        {hasHeadset && (
          <>
            <mesh position={[0, 0.135, 0]}>
              <boxGeometry args={[0.27, 0.032, 0.045]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.55} />
            </mesh>
            <mesh position={[-0.138, 0.0, 0]}>
              <boxGeometry args={[0.038, 0.09, 0.09]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[0.138, 0.0, 0]}>
              <boxGeometry args={[0.038, 0.09, 0.09]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.45} />
            </mesh>
          </>
        )}
      </group>

      {/* Subtle floating status pip above running agents */}
      {isRunning && (
        <mesh position={[0, 1.24, 0]}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshBasicMaterial color="#4ade80" toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}
