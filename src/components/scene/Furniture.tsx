import { AgentData, DecorVariant } from '../../types/office';
import { AgentCharacter } from './AgentCharacter';

interface WorkstationProps {
  position: [number, number, number];
  rotationY?: number;
  accentColor: string;
  agent: AgentData;
  onSelectAgent?: (agent: AgentData) => void;
}

export function Workstation({
  position,
  rotationY = 0,
  accentColor,
  agent,
  onSelectAgent,
}: WorkstationProps) {
  const isRunning = agent.status === 'running';

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        if (!onSelectAgent) return;
        e.stopPropagation();
        onSelectAgent(agent);
      }}
    >
      {/* Desk tabletop */}
      <mesh position={[0, 0.52, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.06, 0.56]} />
        <meshStandardMaterial color="#25334d" roughness={0.55} metalness={0.22} />
      </mesh>
      {/* Front glowing edge accent strip */}
      <mesh position={[0, 0.52, 0.235]}>
        <boxGeometry args={[1.08, 0.02, 0.015]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.6} />
      </mesh>

      {/* Desk legs */}
      {[
        [-0.49, 0.26, -0.27],
        [0.49, 0.26, -0.27],
        [-0.49, 0.26, 0.17],
        [0.49, 0.26, 0.17],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.055, 0.52, 0.055]} />
          <meshStandardMaterial color="#101829" roughness={0.6} metalness={0.5} />
        </mesh>
      ))}

      {/* Dual glowing monitors facing +Z (toward seated character AND camera!) */}
      <group position={[-0.22, 0.74, -0.2]} rotation={[0, 0.14, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.27, 0.032]} />
          <meshStandardMaterial color="#0b1120" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.38, 0.22]} />
          <meshBasicMaterial
            color={isRunning ? accentColor : '#334155'}
            transparent
            opacity={isRunning ? 0.95 : 0.65}
            toneMapped={false}
          />
        </mesh>
        {/* Stand */}
        <mesh position={[0, -0.17, -0.01]}>
          <boxGeometry args={[0.05, 0.1, 0.04]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
      </group>

      <group position={[0.22, 0.74, -0.2]} rotation={[0, -0.14, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.4, 0.25, 0.032]} />
          <meshStandardMaterial color="#0b1120" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.36, 0.2]} />
          <meshBasicMaterial
            color={isRunning ? '#e2e8f0' : '#475569'}
            transparent
            opacity={isRunning ? 0.72 : 0.45}
          />
        </mesh>
        <mesh position={[0, -0.165, -0.01]}>
          <boxGeometry args={[0.05, 0.09, 0.04]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
      </group>

      {/* Keyboard */}
      <mesh position={[0, 0.562, 0.08]}>
        <boxGeometry args={[0.34, 0.022, 0.12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      <mesh position={[0.25, 0.56, 0.08]}>
        <boxGeometry args={[0.06, 0.02, 0.08]} />
        <meshStandardMaterial color="#334155" roughness={0.45} />
      </mesh>

      {/* Warm tiny desk lamp */}
      <group position={[-0.44, 0.55, 0.04]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.055, 0.065, 0.03, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.14, -0.02]} rotation={[0.25, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.014, 0.24, 6]} />
          <meshStandardMaterial color="#475569" metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.24, -0.06]}>
          <coneGeometry args={[0.07, 0.08, 10]} />
          <meshBasicMaterial color="#fde68a" toneMapped={false} />
        </mesh>
      </group>

      {/* Office swivel chair */}
      <group position={[0, 0, 0.48]}>
        {/* Base cross */}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.19, 0.21, 0.04, 5]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.24, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.7} />
        </mesh>
        {/* Seat cushion */}
        <mesh position={[0, 0.29, 0]} castShadow>
          <boxGeometry args={[0.36, 0.065, 0.36]} />
          <meshStandardMaterial color="#1e293b" roughness={0.75} />
        </mesh>
        {/* Backrest */}
        <mesh position={[0, 0.52, 0.15]} castShadow>
          <boxGeometry args={[0.34, 0.4, 0.06]} />
          <meshStandardMaterial color="#1e293b" roughness={0.75} />
        </mesh>
        {/* Subtle colored backrest accent */}
        <mesh position={[0, 0.65, 0.184]}>
          <boxGeometry args={[0.24, 0.045, 0.01]} />
          <meshBasicMaterial color={accentColor} transparent opacity={0.8} />
        </mesh>
      </group>

      {/* Seated typing Agent */}
      <group position={[0, 0, 0.46]}>
        <AgentCharacter
          shirtColor={agent.avatarColor}
          hairColor={agent.hairColor}
          skinColor={agent.skinColor}
          hasHeadset={agent.hasHeadset}
          isRunning={isRunning}
          mode="seated"
          phaseOffset={agent.phaseOffset}
        />
      </group>
    </group>
  );
}

export function PottedPlant({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Pot */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.15, 0.4, 8]} />
        <meshStandardMaterial color="#3b4252" roughness={0.8} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.39, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.04, 8]} />
        <meshStandardMaterial color="#271c19" roughness={0.95} />
      </mesh>
      {/* Layered low-poly foliage */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <dodecahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#16a34a" roughness={0.85} />
      </mesh>
      <mesh position={[0.12, 0.78, 0.08]} castShadow>
        <dodecahedronGeometry args={[0.17, 0]} />
        <meshStandardMaterial color="#22c55e" roughness={0.82} />
      </mesh>
      <mesh position={[-0.1, 0.85, -0.06]} castShadow>
        <dodecahedronGeometry args={[0.15, 0]} />
        <meshStandardMaterial color="#4ade80" roughness={0.82} />
      </mesh>
    </group>
  );
}

export function FloorLamp({
  position,
  color = '#fde68a',
}: {
  position: [number, number, number];
  color?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.06, 12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.03, 1.54, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.58, 0]}>
        <cylinderGeometry args={[0.15, 0.22, 0.28, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.92} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function WallDecor({
  decor,
  color,
}: {
  decor: DecorVariant;
  color: string;
}) {
  // Mounted onto the -Z back wall (inner face at z = -2.67) and -X back wall (inner face at x = -2.67)
  return (
    <group>
      {/* Back -Z wall glowing display / Kanban board */}
      <group position={[0.15, 1.48, -2.65]}>
        <mesh>
          <boxGeometry args={[2.55, 0.96, 0.05]} />
          <meshStandardMaterial color="#0b1224" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[2.42, 0.84]} />
          <meshBasicMaterial color="#0f1b38" />
        </mesh>
        {/* Crisp colored bars representing boards/charts/timelines */}
        {decor === 'analytics-charts' ? (
          [-0.85, -0.5, -0.15, 0.2, 0.55, 0.9].map((x, i) => {
            const h = [0.22, 0.4, 0.3, 0.55, 0.46, 0.64][i];
            return (
              <mesh key={i} position={[x, -0.32 + h / 2, 0.04]}>
                <planeGeometry args={[0.2, h]} />
                <meshBasicMaterial color={i % 2 === 0 ? color : '#e2e8f0'} toneMapped={i % 2 !== 0} />
              </mesh>
            );
          })
        ) : decor === 'dev-rack' ? (
          [-0.65, 0, 0.65].map((x, i) => (
            <group key={i} position={[x, 0, 0.04]}>
              <mesh>
                <planeGeometry args={[0.52, 0.66]} />
                <meshBasicMaterial color="#091321" />
              </mesh>
              {[0.2, 0.06, -0.08, -0.22].map((y, j) => (
                <mesh key={j} position={[0, y, 0.008]}>
                  <planeGeometry args={[0.42, 0.06]} />
                  <meshBasicMaterial color={(i + j) % 2 === 0 ? color : '#38bdf8'} toneMapped={false} />
                </mesh>
              ))}
            </group>
          ))
        ) : (
          [-0.78, -0.26, 0.26, 0.78].map((x, i) => (
            <group key={i} position={[x, 0, 0.04]}>
              <mesh position={[0, 0.26, 0]}>
                <planeGeometry args={[0.42, 0.1]} />
                <meshBasicMaterial color={color} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.04, 0]}>
                <planeGeometry args={[0.42, 0.22]} />
                <meshBasicMaterial color="#334155" />
              </mesh>
              <mesh position={[0, -0.22, 0]}>
                <planeGeometry args={[0.42, 0.18]} />
                <meshBasicMaterial color={i === 0 ? color : '#1e293b'} />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* Side -X wall floating neon shelf + mini screen */}
      <group position={[-2.65, 1.48, -0.15]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.6, 0.8, 0.05]} />
          <meshStandardMaterial color="#0b1224" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.24, 0.03]}>
          <planeGeometry args={[1.4, 0.06]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh position={[-0.36, -0.08, 0.03]}>
          <planeGeometry args={[0.62, 0.44]} />
          <meshBasicMaterial color={color} transparent opacity={0.35} />
        </mesh>
        <mesh position={[0.36, -0.08, 0.03]}>
          <planeGeometry args={[0.62, 0.44]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
      </group>
    </group>
  );
}
