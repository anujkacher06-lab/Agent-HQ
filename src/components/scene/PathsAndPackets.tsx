import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BRAIN_RADIUS, ROOM_SIZE } from '../../data/officeData';
import { RoomData } from '../../types/office';

interface PathsAndPacketsProps {
  rooms: RoomData[];
}

interface Connection {
  room: RoomData;
  curve: THREE.QuadraticBezierCurve3;
  groundCurve: THREE.LineCurve3;
  tubeGeometry: THREE.TubeGeometry;
  groundStripPos: [number, number, number];
  groundStripRotY: number;
  groundStripLen: number;
}

const PACKETS_PER_ROOM = 2;

export function PathsAndPackets({ rooms }: PathsAndPacketsProps) {
  const packetRefs = useRef<Array<THREE.Mesh | null>>([]);
  const groundPacketRefs = useRef<Array<THREE.Mesh | null>>([]);

  const connections = useMemo<Connection[]>(() => {
    return rooms.map((room) => {
      const [rx, , rz] = room.position;
      const dist = Math.hypot(rx, rz);
      const dirX = rx / dist;
      const dirZ = rz / dist;

      // Start on Brain outer perimeter
      const start = new THREE.Vector3(dirX * (BRAIN_RADIUS + 0.56), 0.35, dirZ * (BRAIN_RADIUS + 0.56));
      // End slightly inside room outer rim facing the Brain
      const endDist = dist - ROOM_SIZE * 0.52;
      const end = new THREE.Vector3(dirX * endDist, 0.32, dirZ * endDist);

      // Gentle upward arching Bezier curve for glowing data conduit
      const mid = new THREE.Vector3(
        (start.x + end.x) * 0.5,
        2.15,
        (start.z + end.z) * 0.5,
      );
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeometry = new THREE.TubeGeometry(curve, 32, 0.032, 6, false);

      // Ground walkway strip
      const gStart = new THREE.Vector3(dirX * (BRAIN_RADIUS + 0.45), 0.03, dirZ * (BRAIN_RADIUS + 0.45));
      const gEnd = new THREE.Vector3(dirX * (dist - ROOM_SIZE * 0.48), 0.03, dirZ * (dist - ROOM_SIZE * 0.48));
      const groundCurve = new THREE.LineCurve3(gStart, gEnd);
      const len = gStart.distanceTo(gEnd);
      const midG = new THREE.Vector3().addVectors(gStart, gEnd).multiplyScalar(0.5);
      const rotY = Math.atan2(dirX, dirZ);

      return {
        room,
        curve,
        groundCurve,
        tubeGeometry,
        groundStripPos: [midG.x, 0.03, midG.z],
        groundStripRotY: rotY,
        groundStripLen: len,
      };
    });
  }, [rooms]);

  useEffect(() => {
    return () => {
      connections.forEach((c) => c.tubeGeometry.dispose());
    };
  }, [connections]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    connections.forEach((conn, rIdx) => {
      for (let p = 0; p < PACKETS_PER_ROOM; p++) {
        const meshIdx = rIdx * PACKETS_PER_ROOM + p;
        const speed = 0.24 + (rIdx % 3) * 0.04;
        const raw = (t * speed + rIdx * 0.17 + p * 0.5) % 1;
        // Alternate directions: outbound vs inbound to The Brain
        const u = p === 0 ? raw : 1 - raw;

        const mesh = packetRefs.current[meshIdx];
        if (mesh) {
          conn.curve.getPoint(u, tmpPos);
          mesh.position.copy(tmpPos);
        }

        const gMesh = groundPacketRefs.current[meshIdx];
        if (gMesh) {
          conn.groundCurve.getPoint(u, tmpPos);
          gMesh.position.set(tmpPos.x, 0.09, tmpPos.z);
        }
      }
    });
  });

  return (
    <group>
      {connections.map((conn, rIdx) => (
        <group key={conn.room.id}>
          {/* Ground walkway slab connecting Brain to room */}
          <mesh
            position={conn.groundStripPos}
            rotation={[0, conn.groundStripRotY, 0]}
            receiveShadow
          >
            <boxGeometry args={[0.92, 0.05, conn.groundStripLen]} />
            <meshStandardMaterial color="#0e1a33" roughness={0.78} metalness={0.25} />
          </mesh>

          {/* Thin glowing center stripe on walkway */}
          <mesh
            position={[conn.groundStripPos[0], 0.06, conn.groundStripPos[2]]}
            rotation={[0, conn.groundStripRotY, 0]}
          >
            <boxGeometry args={[0.06, 0.012, conn.groundStripLen]} />
            <meshBasicMaterial color={conn.room.color} transparent opacity={0.6} />
          </mesh>

          {/* Elevated curved glowing energy line */}
          <mesh geometry={conn.tubeGeometry}>
            <meshBasicMaterial
              color={conn.room.color}
              transparent
              opacity={0.45}
              toneMapped={false}
            />
          </mesh>

          {/* Travelling glowing data dots along curved arc & ground */}
          {Array.from({ length: PACKETS_PER_ROOM }).map((_, p) => {
            const idx = rIdx * PACKETS_PER_ROOM + p;
            return (
              <group key={p}>
                <mesh
                  ref={(el) => {
                    packetRefs.current[idx] = el;
                  }}
                >
                  <sphereGeometry args={[0.11, 10, 10]} />
                  <meshBasicMaterial color={conn.room.emissive} toneMapped={false} />
                </mesh>
                <mesh
                  ref={(el) => {
                    groundPacketRefs.current[idx] = el;
                  }}
                >
                  <sphereGeometry args={[0.065, 8, 8]} />
                  <meshBasicMaterial color="#ffffff" toneMapped={false} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
}
