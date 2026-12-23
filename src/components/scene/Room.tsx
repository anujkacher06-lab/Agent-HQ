import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ROOM_HEIGHT, ROOM_SIZE } from '../../data/officeData';
import { useOfficeStore } from '../../store/useOfficeStore';
import { AgentData, RoomData, SubAgentData } from '../../types/office';
import { RoomIcon } from '../ui/RoomIcon';
import { AgentCharacter } from './AgentCharacter';
import { FloorLamp, PottedPlant, WallDecor, Workstation } from './Furniture';

/**
 * Clean non-overlapping desk slots inside a 5.8 x 5.8 room.
 * All floor top surfaces sit at y = 0.24.
 */
const DESK_SLOTS: Array<{ pos: [number, number, number]; rotY: number }> = [
  { pos: [-0.94, 0.24, -1.38], rotY: 0 },
  { pos: [0.96, 0.24, -1.38], rotY: 0 },
  { pos: [-1.52, 0.24, 0.36], rotY: Math.PI / 2 },
  { pos: [0.24, 0.24, 0.4], rotY: 0 },
  { pos: [1.74, 0.24, 0.4], rotY: 0 },
];

const SUB_AGENT_X_OFFSETS = [-1.12, 0, 1.12];

function SubAgentStation({
  subAgent,
  accentColor,
}: {
  subAgent: SubAgentData;
  accentColor: string;
}) {
  const xOffset = SUB_AGENT_X_OFFSETS[subAgent.slotIndex % 3];
  const done = subAgent.progress >= 100;

  return (
    <group position={[xOffset, 0.01, 0]} scale={0.78}>
      {/* Glowing mini desk */}
      <mesh position={[0, 0.48, -0.05]} castShadow>
        <boxGeometry args={[0.92, 0.055, 0.48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.48, 0.195]}>
        <boxGeometry args={[0.9, 0.025, 0.015]} />
        <meshBasicMaterial color={done ? '#4ade80' : '#38bdf8'} toneMapped={false} />
      </mesh>
      {[
        [-0.4, 0.24, -0.22],
        [0.4, 0.24, -0.22],
        [-0.4, 0.24, 0.14],
        [0.4, 0.24, 0.14],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]}>
          <boxGeometry args={[0.048, 0.48, 0.048]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>
      ))}

      {/* Glowing single monitor */}
      <mesh position={[0, 0.68, -0.18]}>
        <boxGeometry args={[0.46, 0.26, 0.032]} />
        <meshStandardMaterial color="#0b1120" roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.68, -0.162]}>
        <planeGeometry args={[0.42, 0.22]} />
        <meshBasicMaterial
          color={done ? '#4ade80' : accentColor}
          toneMapped={false}
        />
      </mesh>

      {/* Seated typing sub-agent character */}
      <group position={[0, 0, 0.36]}>
        <AgentCharacter
          shirtColor={done ? '#22c55e' : '#38bdf8'}
          hairColor="#0f172a"
          skinColor="#f1c27d"
          hasHeadset
          isRunning={!done}
          mode="seated"
          phaseOffset={subAgent.slotIndex * 1.4}
        />
      </group>

      {/* Floating micro-label + progress bar */}
      <Html position={[0, 1.85, 0]} center zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-xl bg-[#071329]/90 backdrop-blur-md border border-sky-400/45 px-2 py-1 shadow-[0_0_16px_rgba(56,189,248,0.3)] min-w-[96px]">
          <div className="flex items-center justify-between gap-2 font-mono text-[9px] text-white mb-0.5">
            <span>{subAgent.name}</span>
            <span className={done ? 'text-emerald-300' : 'text-sky-300'}>
              {done ? 'DONE' : `${Math.round(subAgent.progress)}%`}
            </span>
          </div>
          <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${subAgent.progress}%`,
                backgroundColor: done ? '#4ade80' : '#38bdf8',
              }}
            />
          </div>
        </div>
      </Html>
    </group>
  );
}

interface RoomProps {
  room: RoomData;
  agents: AgentData[];
  isSelected: boolean;
  isHovered: boolean;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
}

export function Room({
  room,
  agents,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: RoomProps) {
  const rimRef = useRef<THREE.Mesh>(null);
  const selectedRoomId = useOfficeStore((s) => s.selectedRoomId);
  const selectAgent = useOfficeStore((s) => s.selectAgent);
  const highlightedModel = useOfficeStore((s) => s.highlightedModel);
  const allSubAgents = useOfficeStore((s) => s.subAgents);
  const roomSubAgents = useMemo(
    () => allSubAgents.filter((sa) => sa.roomId === room.id),
    [allSubAgents, room.id],
  );
  const half = ROOM_SIZE / 2;
  const floorHeight = 0.24;
  const wallThickness = 0.2;

  const runningCount = useMemo(
    () => agents.filter((a) => a.status === 'running').length,
    [agents],
  );
  const hasHighlightedModel = useMemo(
    () => !highlightedModel || agents.some((a) => a.model === highlightedModel),
    [highlightedModel, agents],
  );
  const labelDimmed =
    (selectedRoomId !== null && selectedRoomId !== room.id) ||
    !hasHighlightedModel;

  const emissiveIntensity = useMemo(
    () => (isSelected ? 1.5 : isHovered ? 1.05 : 0.65),
    [isSelected, isHovered],
  );

  useFrame((state) => {
    if (rimRef.current) {
      const pulse = isSelected
        ? 0.9 + Math.sin(state.clock.elapsedTime * 3.2) * 0.1
        : isHovered
          ? 0.85
          : 0.6;
      const mat = rimRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = pulse;
    }
  });

  return (
    <group
      position={room.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover(false);
      }}
    >
      {/* Thick beveled-feel floor slab */}
      <mesh position={[0, floorHeight / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[ROOM_SIZE, floorHeight, ROOM_SIZE]} />
        <meshStandardMaterial
          color={isSelected ? '#1a2d54' : isHovered ? '#162749' : '#101d38'}
          roughness={0.62}
          metalness={0.3}
        />
      </mesh>

      {/* Bottom dark foundation plinth */}
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[ROOM_SIZE + 0.14, 0.16, ROOM_SIZE + 0.14]} />
        <meshStandardMaterial color="#070d1d" roughness={0.75} metalness={0.4} />
      </mesh>

      {/* Glowing perimeter edge strip around floor slab */}
      <mesh ref={rimRef} position={[0, 0.03, 0]}>
        <boxGeometry args={[ROOM_SIZE + 0.06, 0.045, ROOM_SIZE + 0.06]} />
        <meshBasicMaterial
          color={room.color}
          transparent
          opacity={0.6}
          toneMapped={false}
        />
      </mesh>

      {/* Top colored edge trim along the two open front edges (+X and +Z) */}
      <mesh position={[0, floorHeight + 0.006, half - 0.03]}>
        <boxGeometry args={[ROOM_SIZE, 0.015, 0.05]} />
        <meshBasicMaterial color={room.emissive} transparent opacity={0.85} />
      </mesh>
      <mesh position={[half - 0.03, floorHeight + 0.006, 0]}>
        <boxGeometry args={[0.05, 0.015, ROOM_SIZE]} />
        <meshBasicMaterial color={room.emissive} transparent opacity={0.85} />
      </mesh>

      {/* Two back walls (-Z and -X) — always open toward isometric camera (+X,+Y,+Z) */}
      <mesh
        position={[0, floorHeight + ROOM_HEIGHT / 2, -half + wallThickness / 2]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[ROOM_SIZE, ROOM_HEIGHT, wallThickness]} />
        <meshStandardMaterial color="#182644" roughness={0.72} metalness={0.18} />
      </mesh>
      <mesh
        position={[-half + wallThickness / 2, floorHeight + ROOM_HEIGHT / 2, 0]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[wallThickness, ROOM_HEIGHT, ROOM_SIZE]} />
        <meshStandardMaterial color="#15223e" roughness={0.72} metalness={0.18} />
      </mesh>

      {/* Glowing top accent crown strips on both back walls */}
      <mesh position={[0, floorHeight + ROOM_HEIGHT + 0.02, -half + wallThickness / 2]}>
        <boxGeometry args={[ROOM_SIZE + 0.02, 0.055, wallThickness + 0.02]} />
        <meshStandardMaterial
          color={room.color}
          emissive={room.color}
          emissiveIntensity={emissiveIntensity}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-half + wallThickness / 2, floorHeight + ROOM_HEIGHT + 0.02, 0]}>
        <boxGeometry args={[wallThickness + 0.02, 0.055, ROOM_SIZE + 0.02]} />
        <meshStandardMaterial
          color={room.color}
          emissive={room.color}
          emissiveIntensity={emissiveIntensity}
          toneMapped={false}
        />
      </mesh>

      {/* Mid-wall subtle colored horizontal neon stripe */}
      <mesh position={[0, floorHeight + 0.56, -half + wallThickness + 0.008]}>
        <boxGeometry args={[ROOM_SIZE - 0.35, 0.032, 0.015]} />
        <meshBasicMaterial color={room.emissive} transparent opacity={0.55} />
      </mesh>
      <mesh position={[-half + wallThickness + 0.008, floorHeight + 0.56, 0]}>
        <boxGeometry args={[0.015, 0.032, ROOM_SIZE - 0.35]} />
        <meshBasicMaterial color={room.emissive} transparent opacity={0.55} />
      </mesh>

      {/* Subtle room woven rug */}
      <mesh position={[0.18, floorHeight + 0.012, -0.05]} receiveShadow>
        <boxGeometry args={[4.45, 0.024, 3.65]} />
        <meshStandardMaterial
          color={room.accentSoft}
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>

      {/* Subtle "Sub-Agent Bay" floor marker near open front edge */}
      <group position={[0.35, floorHeight + 0.016, 2.05]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.5, 0.96]} />
          <meshBasicMaterial
            color={roomSubAgents.length > 0 ? '#38bdf8' : room.color}
            transparent
            opacity={roomSubAgents.length > 0 ? 0.22 : 0.08}
          />
        </mesh>
        {/* Crisp front/back bay guide lines */}
        <mesh position={[0, 0.004, -0.47]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.5, roomSubAgents.length > 0 ? 0.045 : 0.03]} />
          <meshBasicMaterial
            color={roomSubAgents.length > 0 ? '#7dd3fc' : room.emissive}
            transparent
            opacity={roomSubAgents.length > 0 ? 0.9 : 0.4}
            toneMapped={roomSubAgents.length === 0}
          />
        </mesh>
        <mesh position={[0, 0.004, 0.47]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.5, roomSubAgents.length > 0 ? 0.045 : 0.03]} />
          <meshBasicMaterial
            color={roomSubAgents.length > 0 ? '#7dd3fc' : room.emissive}
            transparent
            opacity={roomSubAgents.length > 0 ? 0.9 : 0.4}
            toneMapped={roomSubAgents.length === 0}
          />
        </mesh>

        {/* Spawned temporary sub-agents */}
        {roomSubAgents.map((sub) => (
          <SubAgentStation
            key={sub.id}
            subAgent={sub}
            accentColor={room.emissive}
          />
        ))}
      </group>

      {/* Wall boards & decor unique per room theme */}
      <WallDecor decor={room.decor} color={room.color} />

      {/* Plants & warm floor lamp */}
      <PottedPlant position={[-2.24, floorHeight, -2.18]} scale={1.08} />
      <PottedPlant position={[-2.26, floorHeight, 2.18]} scale={0.86} />
      <FloorLamp position={[2.38, floorHeight, -2.2]} color="#fde68a" />

      {/* Workstations + seated typing agent characters */}
      {agents.map((agent) => {
        const slot = DESK_SLOTS[agent.deskIndex % DESK_SLOTS.length];
        return (
          <Workstation
            key={agent.id}
            position={slot.pos}
            rotationY={slot.rotY}
            accentColor={room.color}
            agent={agent}
            onSelectAgent={(a) => {
              onSelect();
              selectAgent(a.id);
            }}
          />
        );
      })}

      {/* Floating room label: icon, team name, X agents · Y running, small avatars */}
      <Html
        position={[0, ROOM_HEIGHT + 1.55, 0]}
        center
        zIndexRange={[10, 0]}
        style={{
          pointerEvents: 'auto',
          transition: 'opacity 200ms ease, transform 200ms ease',
          opacity: labelDimmed ? 0.24 : 1,
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          onMouseEnter={() => onHover(true)}
          onMouseLeave={() => onHover(false)}
          className="group whitespace-nowrap rounded-2xl bg-[#081228]/82 backdrop-blur-md border px-2.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-all hover:scale-[1.04] flex items-center gap-2"
          style={{
            borderColor:
              isSelected || isHovered ? `${room.color}cc` : 'rgba(255,255,255,0.14)',
            boxShadow: isSelected
              ? `0 0 22px ${room.color}55, 0 8px 24px rgba(0,0,0,0.5)`
              : `0 8px 24px rgba(0,0,0,0.45)`,
          }}
        >
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10"
            style={{ backgroundColor: `${room.color}28` }}
          >
            <RoomIcon
              name={room.icon}
              className="h-3.5 w-3.5"
              style={{ color: room.emissive }}
            />
          </span>

          <div className="flex flex-col items-start leading-tight pr-0.5">
            <span className="text-[11.5px] font-semibold text-white">
              {room.name}
            </span>
            <span className="font-mono text-[9.5px] text-slate-300/90">
              {agents.length} agents ·{' '}
              <span style={{ color: '#4ade80' }}>{runningCount} running</span>
            </span>
          </div>

          {/* Mini stacked agent avatars */}
          <div className="flex items-center -space-x-1.5 pl-0.5">
            {agents.slice(0, 4).map((a) => (
              <span
                key={a.id}
                className="relative h-4 w-4 rounded-full border border-[#081228] flex items-center justify-center text-[7px] font-bold text-white"
                style={{
                  backgroundColor: a.avatarColor,
                  opacity:
                    highlightedModel && a.model !== highlightedModel ? 0.28 : 1,
                }}
                title={`${a.name} (${a.model})`}
              >
                {a.name[0]}
                {a.status === 'running' && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-emerald-400 ring-1 ring-[#081228]" />
                )}
              </span>
            ))}
            {agents.length > 4 && (
              <span className="h-4 w-4 rounded-full border border-[#081228] bg-slate-800 flex items-center justify-center font-mono text-[7px] text-slate-300">
                +{agents.length - 4}
              </span>
            )}
          </div>
        </button>
      </Html>
    </group>
  );
}
