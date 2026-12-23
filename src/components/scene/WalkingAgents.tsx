import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BRAIN_RADIUS, ROOM_SIZE } from '../../data/officeData';
import { RoomData } from '../../types/office';
import { AgentCharacter } from './AgentCharacter';

interface WalkerSpec {
  id: string;
  roomIndex: number;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  speed: number;
  phase: number;
  laneOffset: number;
}

const WALKERS: WalkerSpec[] = [
  { id: 'w-1', roomIndex: 0, shirtColor: '#3b82f6', hairColor: '#0f172a', skinColor: '#f1c27d', speed: 0.14, phase: 0.1, laneOffset: 0.24 },
  { id: 'w-2', roomIndex: 2, shirtColor: '#ec4899', hairColor: '#3f3f46', skinColor: '#e0ac69', speed: 0.12, phase: 0.45, laneOffset: -0.24 },
  { id: 'w-3', roomIndex: 3, shirtColor: '#a855f7', hairColor: '#1e1b4b', skinColor: '#c68642', speed: 0.15, phase: 0.72, laneOffset: 0.24 },
  { id: 'w-4', roomIndex: 6, shirtColor: '#22c55e', hairColor: '#451a03', skinColor: '#ffdbac', speed: 0.11, phase: 0.3, laneOffset: -0.24 },
  { id: 'w-5', roomIndex: 7, shirtColor: '#f97316', hairColor: '#1c1917', skinColor: '#f1c27d', speed: 0.13, phase: 0.85, laneOffset: 0.22 },
];

export function WalkingAgents({ rooms }: { rooms: RoomData[] }) {
  const refs = useRef<Array<THREE.Group | null>>([]);

  const paths = useMemo(() => {
    return WALKERS.map((w) => {
      const room = rooms[w.roomIndex % rooms.length];
      const [rx, , rz] = room.position;
      const dist = Math.hypot(rx, rz);
      const dirX = rx / dist;
      const dirZ = rz / dist;
      // Perpendicular vector for tidy walkway lane
      const perpX = -dirZ;
      const perpZ = dirX;

      const startDist = BRAIN_RADIUS + 0.9;
      const endDist = dist - ROOM_SIZE * 0.56;
      const start = new THREE.Vector3(
        dirX * startDist + perpX * w.laneOffset,
        0.06,
        dirZ * startDist + perpZ * w.laneOffset,
      );
      const end = new THREE.Vector3(
        dirX * endDist + perpX * w.laneOffset,
        0.06,
        dirZ * endDist + perpZ * w.laneOffset,
      );
      return { start, end };
    });
  }, [rooms]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    WALKERS.forEach((w, idx) => {
      const grp = refs.current[idx];
      if (!grp) return;
      const { start, end } = paths[idx];

      // Ping-pong with smooth ease near endpoints
      const raw = (t * w.speed + w.phase) % 2;
      const goingOut = raw < 1;
      const alpha = goingOut ? raw : 2 - raw;
      const eased = alpha * alpha * (3 - 2 * alpha);

      tmpPos.lerpVectors(start, end, eased);
      grp.position.copy(tmpPos);

      const dx = (goingOut ? end.x - start.x : start.x - end.x);
      const dz = (goingOut ? end.z - start.z : start.z - end.z);
      grp.rotation.y = Math.atan2(dx, dz);
    });
  });

  return (
    <group>
      {WALKERS.map((w, idx) => (
        <group
          key={w.id}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          scale={0.92}
        >
          <AgentCharacter
            shirtColor={w.shirtColor}
            hairColor={w.hairColor}
            skinColor={w.skinColor}
            mode="walking"
            phaseOffset={w.phase * 5}
          />
        </group>
      ))}
    </group>
  );
}
