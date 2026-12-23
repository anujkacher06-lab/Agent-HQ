import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_ZOOM, useOfficeStore } from '../../store/useOfficeStore';
import { CameraController } from './CameraController';
import { PathsAndPackets } from './PathsAndPackets';
import { Room } from './Room';
import { StarField } from './StarField';
import { TheBrain } from './TheBrain';
import { WalkingAgents } from './WalkingAgents';

function ConcentricFloorRings() {
  return (
    <group position={[0, -0.02, 0]}>
      {/* Faint dark expanse plane under the office island */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[32, 64]} />
        <meshStandardMaterial color="#070e20" roughness={0.94} metalness={0.12} />
      </mesh>
      {/* Subtle architectural concentric ring guides */}
      {[7.5, 11.1, 14.2, 18.2, 22.8].map((r, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <ringGeometry args={[r - 0.028, r + 0.028, 96]} />
          <meshBasicMaterial
            color={i === 2 ? '#3b82f6' : '#1e3a5f'}
            transparent
            opacity={i === 2 ? 0.24 : 0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function SceneContent() {
  const rooms = useOfficeStore((s) => s.rooms);
  const agents = useOfficeStore((s) => s.agents);
  const selectedRoomId = useOfficeStore((s) => s.selectedRoomId);
  const hoveredRoomId = useOfficeStore((s) => s.hoveredRoomId);
  const selectRoom = useOfficeStore((s) => s.selectRoom);
  const setHoveredRoom = useOfficeStore((s) => s.setHoveredRoom);

  const agentsByRoom = useMemo(() => {
    const map: Record<string, typeof agents> = {};
    for (const r of rooms) map[r.id] = [];
    for (const a of agents) {
      if (map[a.roomId]) map[a.roomId].push(a);
    }
    return map;
  }, [rooms, agents]);

  return (
    <>
      {/* Deep navy atmosphere */}
      <color attach="background" args={['#050a18']} />
      <fog attach="fog" args={['#050a18', 48, 108]} />

      {/* Crisp dark-mode 3-point + hemisphere lighting */}
      <hemisphereLight args={['#8fb8ff', '#0b1124', 0.92]} />
      <directionalLight
        position={[24, 34, 18]}
        intensity={1.55}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={5}
        shadow-camera-far={95}
        shadow-bias={-0.0004}
      />
      {/* Cool indigo rim fill */}
      <directionalLight position={[-22, 16, -24]} intensity={0.62} color="#6366f1" />
      <directionalLight position={[14, 10, -26]} intensity={0.35} color="#38bdf8" />

      <StarField />
      <ConcentricFloorRings />
      <PathsAndPackets rooms={rooms} />
      <TheBrain />
      <WalkingAgents rooms={rooms} />

      {rooms.map((room) => (
        <Room
          key={room.id}
          room={room}
          agents={agentsByRoom[room.id] ?? []}
          isSelected={selectedRoomId === room.id}
          isHovered={hoveredRoomId === room.id}
          onSelect={() => selectRoom(room.id)}
          onHover={(h) => setHoveredRoom(h ? room.id : null)}
        />
      ))}

      <CameraController />

      {/* Selective soft bloom & gentle vignette tuned for 60fps */}
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={1.0}
          intensity={0.42}
          radius={0.62}
        />
        <Vignette offset={0.35} darkness={0.45} />
      </EffectComposer>
    </>
  );
}

export function AgentHQScene() {
  const resetCamera = useOfficeStore((s) => s.resetCamera);

  return (
    <Canvas
      orthographic
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{
        position: DEFAULT_CAMERA_POS,
        zoom: DEFAULT_CAMERA_ZOOM,
        near: -60,
        far: 180,
      }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onPointerMissed={() => resetCamera()}
      className="w-full h-full"
    >
      <SceneContent />
    </Canvas>
  );
}
